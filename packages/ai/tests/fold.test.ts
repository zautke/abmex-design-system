// @vitest-environment node
import { describe, expect, it, vi } from 'vitest';
import { emptyConversation, foldConversationList, reduceConversation, reduceKv, type ConversationListCache, type ConversationView } from '../src/client/fold.js';
import type { Log } from '../src/client/log.js';
import type { LogEventRow } from '../src/client/db.js';

const row = (seq: number, type: string, payload: unknown, aggregate = 'conv:c1'): LogEventRow => ({ seq, aggregate, type, v: 1, ts: seq, payload, hash: 'h' }) as LogEventRow;
const fold = (rows: LogEventRow[]): ConversationView => rows.reduce(reduceConversation, emptyConversation('c1'));
const kv = (rows: LogEventRow[]) => rows.reduce(reduceKv, { values: {}, throughSeq: 0 });

const turnRows = [
  row(1, 'conversation.created', { conversationId: 'c1', title: 'A' }),
  row(2, 'message.appended', { conversationId: 'c1', messageId: 'a1', role: 'assistant', turnId: 't1' }),
  row(3, 'turn.started', { conversationId: 'c1', turnId: 't1', userMessageId: 'u1', assistantMessageId: 'a1', model: { provider: 'p', model: 'm' } }),
  row(4, 'part.appended', { conversationId: 'c1', messageId: 'a1', partId: 'p1', kind: 'text' }),
  row(5, 'part.delta', { conversationId: 'c1', messageId: 'a1', partId: 'p1', offset: 0, text: 'hi' }),
  row(6, 'part.appended', { conversationId: 'c1', messageId: 'a1', partId: 'tool1', kind: 'tool', toolCallId: 'tc1', toolName: 'x' }),
];

describe('folds', () => {
  it('skips a known type whose payload fails its schema, records it, and keeps folding', () => {
    const view = fold([row(1, 'conversation.created', null), row(2, 'message.appended', { conversationId: 'c1', messageId: 'm1', role: 'user', text: 'kept' })]);
    expect(view.messages.map((m) => m.text)).toEqual(['kept']);
    expect(view.anomalies).toHaveLength(1);
    expect(view.anomalies[0]).toMatchObject({ seq: 1, reason: expect.stringMatching(/^invalid conversation\.created@1 payload/) });
    expect(view.throughSeq).toBe(2);
    expect(kv([row(1, 'kv.set', null, 'app'), row(2, 'kv.set', { key: 'a', value: 1 }, 'app')])).toEqual({ values: { a: 1 }, throughSeq: 2 });
  });

  it('never adopts a snapshot older than the state already folded', () => {
    const stale = { ...emptyConversation('c1'), title: 'Old', throughSeq: 10 };
    const view = fold([
      row(1, 'conversation.created', { conversationId: 'c1', title: 'Old' }),
      row(11, 'conversation.renamed', { conversationId: 'c1', title: 'Renamed', source: 'manual' }),
      row(12, 'conversation.snapshot', { conversationId: 'c1', state: stale, throughSeq: 10 }),
    ]);
    expect(view.title).toBe('Renamed');
    expect(view.throughSeq).toBe(12);
    // a snapshot that covers the folded state is still adopted
    expect(fold([row(1, 'conversation.created', { conversationId: 'c1', title: 'Old' }), row(3, 'conversation.snapshot', { conversationId: 'c1', state: { ...stale, title: 'Snap', throughSeq: 2 }, throughSeq: 2 })]).title).toBe('Snap');
    const settings = kv([row(1, 'kv.set', { key: 'a', value: 1 }, 'app'), row(11, 'kv.set', { key: 'a', value: 2 }, 'app'), row(12, 'kv.snapshot', { state: { a: 1 }, throughSeq: 10 }, 'app')]);
    expect(settings).toEqual({ values: { a: 2 }, throughSeq: 12 });
  });

  it('records stream updates after a terminal turn as anomalies instead of applying them', () => {
    const view = fold([
      ...turnRows,
      row(7, 'part.state', { conversationId: 'c1', messageId: 'a1', partId: 'tool1', state: 'interrupted', errorText: 'interrupted' }),
      row(8, 'turn.interrupted', { conversationId: 'c1', turnId: 't1' }),
      row(9, 'part.delta', { conversationId: 'c1', messageId: 'a1', partId: 'p1', offset: 2, text: ' late' }),
      row(10, 'part.state', { conversationId: 'c1', messageId: 'a1', partId: 'tool1', state: 'output-available', output: 'late' }),
      row(11, 'part.appended', { conversationId: 'c1', messageId: 'a1', partId: 'p2', kind: 'text' }),
      row(12, 'part.excluded', { conversationId: 'c1', messageId: 'a1', partId: 'p1', excluded: true }),
    ]);
    const m = view.messages[0]!;
    expect(m.status).toBe('interrupted');
    expect(m.parts.map((p) => p.partId)).toEqual(['p1', 'tool1']);
    expect(m.parts[0]).toMatchObject({ text: 'hi', excluded: true });
    expect(m.parts[1]).toMatchObject({ state: 'interrupted' });
    expect(view.anomalies.map((a) => a.seq)).toEqual([9, 10, 11]);
    expect(view.anomalies[0]!.reason).toBe('part.delta after terminal for turn t1');
  });
});

describe('conversation list', () => {
  it('reads only rows newer than each cached cursor on later calls', async () => {
    const rows = [row(1, 'conversation.created', { conversationId: 'c1', title: 'A' }), row(2, 'message.appended', { conversationId: 'c1', messageId: 'm1', role: 'user', text: 'x' })];
    const readAggregate = vi.fn(async (_aggregate: string, after = 0) => rows.filter((r) => r.seq > after));
    const log = { aggregates: async () => ['conv:c1'], readAggregate } as unknown as Log;
    const cache: ConversationListCache = new Map();
    expect(await foldConversationList(log, cache)).toEqual([{ conversationId: 'c1', title: 'A', updatedAt: 2, deleted: false }]);
    rows.push(row(3, 'conversation.renamed', { conversationId: 'c1', title: 'B', source: 'manual' }));
    expect(await foldConversationList(log, cache)).toEqual([{ conversationId: 'c1', title: 'B', updatedAt: 3, deleted: false }]);
    expect(readAggregate).toHaveBeenLastCalledWith('conv:c1', 2);
    rows.push(row(4, 'conversation.deleted', { conversationId: 'c1' }));
    expect(await foldConversationList(log, cache)).toEqual([]);
  });
});
