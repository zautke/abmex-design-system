import * as v from 'valibot';
import { AGGREGATE_PREFIX, lookupEvent, type ToolState, type Usage } from '../events.js';
import type { LogEventRow } from './db.js';
import type { Log } from './log.js';

/**
 * Fold-on-read projections (plan C2, C14). Each fold is a pure reducer over an aggregate's event
 * slice; `foldIncremental` applies only `seq > state.throughSeq`. Unknown or post-terminal events
 * are kept visible as `anomalies` (never dropped silently, review N1).
 */

export interface PartView {
  partId: string;
  kind: 'text' | 'reasoning' | 'tool' | 'image';
  text: string;
  toolCallId?: string | undefined;
  toolName?: string | undefined;
  state?: ToolState | undefined;
  input?: unknown;
  output?: unknown;
  errorText?: string | undefined;
  excluded?: boolean | undefined;
}

export interface MessageView {
  messageId: string;
  role: 'user' | 'assistant' | 'system' | 'notice';
  kind?: string | undefined;
  turnId?: string | undefined;
  text: string;
  parts: PartView[];
  images: Array<{ sha256: string; mime: string; width?: number | undefined; height?: number | undefined }>;
  status: 'streaming' | 'complete' | 'interrupted' | 'error';
  createdAt: number;
  usage?: Usage | undefined;
}

export interface TurnView {
  turnId: string;
  assistantMessageId: string;
  startedAt: number;
  finishedAt?: number | undefined;
  reason?: string | undefined;
  usage?: Usage | undefined;
  status: 'open' | 'finished' | 'interrupted';
}

export interface ConversationView {
  conversationId: string;
  title: string;
  titleSource: 'default' | 'auto' | 'manual';
  createdAt: number;
  updatedAt: number;
  deleted: boolean;
  messages: MessageView[];
  turns: Record<string, TurnView>;
  anomalies: Array<{ seq: number; reason: string }>;
  throughSeq: number;
}

/**
 * Why a row is skipped, or `undefined` when it folds: its `type@v` is outside the catalogue, or its
 * payload fails that entry's schema. `Log.append` checks only the envelope, so a stored row of a known
 * type can still carry a bad payload; it must never reach a reducer that dereferences it.
 */
function skipReason(row: LogEventRow): string | undefined {
  const defn = lookupEvent(row.type, row.v);
  if (!defn) return `unknown ${row.type}@${row.v}`;
  const parsed = v.safeParse(defn.payload, row.payload);
  return parsed.success ? undefined : `invalid ${row.type}@${row.v} payload: ${v.summarize(parsed.issues)}`;
}

/** True when the row folds; every fold skips the rest, and its cursor still advances. */
const known = (row: LogEventRow): boolean => skipReason(row) === undefined;

export function emptyConversation(conversationId: string): ConversationView {
  return { conversationId, title: 'New Chat', titleSource: 'default', createdAt: 0, updatedAt: 0, deleted: false, messages: [], turns: {}, anomalies: [], throughSeq: 0 };
}

/**
 * Applies one row. Writes `state`'s top-level fields and its `messages`, `turns` and `anomalies`
 * containers in place, but never mutates a message, part or turn object: one it changes is replaced
 * by a copy, so a view published earlier that shares those objects never changes under its reader.
 */
export function reduceConversation(state: ConversationView, row: LogEventRow): ConversationView {
  const s = state;
  const p = row.payload as Record<string, unknown>;
  const turnOf = (id: unknown) => s.turns[String(id)];
  /** Replace message `id` with a copy (parts array copied too) and return the copy. */
  const editMessage = (id: unknown): MessageView | undefined => {
    const i = s.messages.findIndex((m) => m.messageId === id);
    if (i < 0) return undefined;
    const m = { ...s.messages[i]!, parts: [...s.messages[i]!.parts] };
    s.messages[i] = m;
    return m;
  };
  /** Replace part `partId` of message `messageId` (and that message) with copies; return the part copy. */
  const editPart = (messageId: unknown, partId: unknown): PartView | undefined => {
    if (!s.messages.find((m) => m.messageId === messageId)?.parts.some((x) => x.partId === partId)) return undefined;
    const m = editMessage(messageId)!;
    const j = m.parts.findIndex((x) => x.partId === partId);
    return (m.parts[j] = { ...m.parts[j]! });
  };
  /** A stream update for a message whose turn already ended is recorded, never applied. */
  const late = (messageId: unknown): boolean => {
    const t = Object.values(s.turns).find((x) => x.assistantMessageId === messageId && x.status !== 'open');
    if (t) s.anomalies.push({ seq: row.seq, reason: `${row.type} after terminal for turn ${t.turnId}` });
    return t !== undefined;
  };
  // A `type@v` outside the catalogue (e.g. a newer client's v2), or a payload that fails its schema,
  // is never read: it falls to `default` and stays visible as an anomaly.
  const skip = skipReason(row);
  switch (skip === undefined ? row.type : undefined) {
    case 'conversation.created':
      s.title = String(p.title ?? s.title);
      s.createdAt ||= row.ts;
      break;
    case 'conversation.renamed':
      s.title = String(p.title);
      s.titleSource = p.source === 'manual' ? 'manual' : 'auto';
      break;
    case 'conversation.deleted':
      s.deleted = true;
      break;
    case 'conversation.cleared':
      s.messages = [];
      s.turns = {};
      break;
    case 'conversation.snapshot': {
      // The snapshot covers `seq <= throughSeq`. State already folded past that point holds rows the
      // snapshot lacks (written between capture and append); adopting it would erase them.
      const snap = p.state as ConversationView | undefined;
      if (snap && typeof snap === 'object' && Number(p.throughSeq) >= s.throughSeq) Object.assign(s, structuredClone(snap));
      break;
    }
    case 'turn.started': {
      const turnId = String(p.turnId);
      s.turns[turnId] = { turnId, assistantMessageId: String(p.assistantMessageId), startedAt: row.ts, status: 'open' };
      break;
    }
    case 'turn.finished':
    case 'turn.interrupted': {
      const open = turnOf(p.turnId);
      if (!open) break;
      if (open.status !== 'open') {
        s.anomalies.push({ seq: row.seq, reason: `${row.type} after terminal for turn ${open.turnId}` });
        break;
      }
      const t: TurnView = { ...open, status: row.type === 'turn.finished' ? 'finished' : 'interrupted', finishedAt: row.ts };
      if (row.type === 'turn.finished') {
        t.reason = String(p.reason);
        t.usage = p.usage as Usage | undefined;
      }
      s.turns[t.turnId] = t;
      const m = editMessage(t.assistantMessageId);
      if (m) {
        m.status = row.type === 'turn.interrupted' ? 'interrupted' : p.reason === 'error' ? 'error' : p.reason === 'abort' ? 'interrupted' : 'complete';
        if (t.usage) m.usage = t.usage;
      }
      break;
    }
    case 'message.appended': {
      const images = (p.images as MessageView['images'] | undefined) ?? [];
      s.messages.push({
        messageId: String(p.messageId),
        role: p.role as MessageView['role'],
        kind: p.kind as string | undefined,
        turnId: p.turnId as string | undefined,
        text: String(p.text ?? ''),
        parts: [],
        images,
        status: p.role === 'assistant' ? 'streaming' : 'complete',
        createdAt: row.ts,
      });
      break;
    }
    case 'part.appended': {
      if (late(p.messageId)) break;
      editMessage(p.messageId)?.parts.push({ partId: String(p.partId), kind: p.kind as PartView['kind'], text: '', toolCallId: p.toolCallId as string | undefined, toolName: p.toolName as string | undefined });
      break;
    }
    case 'part.delta': {
      if (late(p.messageId)) break;
      const current = s.messages.find((m) => m.messageId === p.messageId)?.parts.find((x) => x.partId === p.partId);
      if (!current) break;
      const offset = Number(p.offset);
      // Idempotent by offset (C13): a replayed or out-of-order delta never duplicates text.
      if (offset === current.text.length) editPart(p.messageId, p.partId)!.text += String(p.text);
      else if (offset < current.text.length) {
        /* already applied */
      } else s.anomalies.push({ seq: row.seq, reason: `delta gap on ${current.partId}: have ${current.text.length}, got offset ${offset}` });
      break;
    }
    case 'part.state': {
      if (late(p.messageId)) break;
      const part = editPart(p.messageId, p.partId);
      if (!part) break;
      part.state = p.state as ToolState;
      if ('input' in p) part.input = p.input;
      if ('output' in p) part.output = p.output;
      if (p.errorText !== undefined) part.errorText = String(p.errorText);
      break;
    }
    case 'part.excluded': {
      const part = editPart(p.messageId, p.partId);
      if (part) part.excluded = Boolean(p.excluded);
      break;
    }
    case 'usage.recorded':
      break;
    case 'imported.row':
      break; // the consumer's importer folds its own rows (plan S3); the package only stores them
    default:
      s.anomalies.push({ seq: row.seq, reason: skip ?? `unknown ${row.type}@${row.v}` });
  }
  s.updatedAt = Math.max(s.updatedAt, row.ts);
  s.throughSeq = row.seq;
  return s;
}

export interface ConversationSummary {
  conversationId: string;
  title: string;
  updatedAt: number;
  deleted: boolean;
}

/** Full fold of one conversation from its slice (or from its newest snapshot onward). */
export async function foldConversation(log: Log, conversationId: string, after = 0): Promise<ConversationView> {
  const aggregate = `${AGGREGATE_PREFIX.conversation}${conversationId}`;
  const rows = await log.readAggregate(aggregate, after);
  return rows.reduce(reduceConversation, emptyConversation(conversationId));
}

/**
 * Incremental fold (C14): applies only rows newer than `state.throughSeq` and never mutates `state`.
 * With new rows it returns a new view; messages, parts and turns the rows do not touch keep their
 * identity, so memoized consumers re-render only what changed. With none it returns `state` itself.
 */
export async function foldConversationFrom(log: Log, state: ConversationView): Promise<ConversationView> {
  const aggregate = `${AGGREGATE_PREFIX.conversation}${state.conversationId}`;
  const rows = await log.readAggregate(aggregate, state.throughSeq);
  if (rows.length === 0) return state;
  return rows.reduce(reduceConversation, { ...state, messages: [...state.messages], turns: { ...state.turns }, anomalies: [...state.anomalies] });
}

/** Per-aggregate summaries and cursors for `foldConversationList`; keep one per subscriber. */
export type ConversationListCache = Map<string, ConversationSummary & { throughSeq: number }>;

/**
 * Conversation list: one light fold per conversation aggregate (title/updatedAt/deleted only). Pass
 * the same `cache` on every call and each aggregate reads only rows newer than its cached cursor, so a
 * streamed delta costs one empty range read per other conversation, never a reread of the history.
 */
export async function foldConversationList(log: Log, cache: ConversationListCache = new Map()): Promise<ConversationSummary[]> {
  const out: ConversationSummary[] = [];
  for (const aggregate of await log.aggregates(AGGREGATE_PREFIX.conversation)) {
    const conversationId = aggregate.slice(AGGREGATE_PREFIX.conversation.length);
    const c = { ...(cache.get(aggregate) ?? { conversationId, title: 'New Chat', updatedAt: 0, deleted: false, throughSeq: 0 }) };
    for (const r of await log.readAggregate(aggregate, c.throughSeq)) {
      c.throughSeq = r.seq;
      if (!known(r)) continue;
      const p = r.payload as Record<string, unknown>;
      if (r.type === 'conversation.created' || r.type === 'conversation.renamed') c.title = String(p.title ?? c.title);
      if (r.type === 'conversation.deleted') c.deleted = true;
      c.updatedAt = Math.max(c.updatedAt, r.ts);
    }
    cache.set(aggregate, c);
    if (!c.deleted) out.push({ conversationId, title: c.title, updatedAt: c.updatedAt, deleted: false });
  }
  return out.sort((a, b) => b.updatedAt - a.updatedAt);
}

export interface KvView {
  values: Record<string, unknown>;
  throughSeq: number;
}

export function reduceKv(state: KvView, row: LogEventRow): KvView {
  const p = row.payload as Record<string, unknown>;
  if (!known(row)) {
    // skipped, cursor still advances
  } else if (row.type === 'kv.set') {
    // Own data property, so a key such as `__proto__` is stored rather than invoking the prototype setter.
    Object.defineProperty(state.values, String(p.key), { value: p.value, enumerable: true, writable: true, configurable: true });
  }
  else if (row.type === 'kv.deleted') delete state.values[String(p.key)];
  // Same rule as `conversation.snapshot`: never adopt a snapshot older than the folded state.
  else if (row.type === 'kv.snapshot' && Number(p.throughSeq) >= state.throughSeq) state.values = { ...(p.state as Record<string, unknown>) };
  state.throughSeq = row.seq;
  return state;
}

export async function foldKv(log: Log, state: KvView = { values: {}, throughSeq: 0 }): Promise<KvView> {
  const rows = await log.readAggregate(AGGREGATE_PREFIX.app, state.throughSeq);
  return rows.reduce(reduceKv, state);
}

export async function foldThemes(log: Log): Promise<Record<string, unknown>> {
  const out: Record<string, unknown> = {};
  for (const aggregate of await log.aggregates(AGGREGATE_PREFIX.theme)) {
    for (const r of await log.readAggregate(aggregate)) {
      if (!known(r)) continue;
      const p = r.payload as Record<string, unknown>;
      if (r.type === 'theme.put') out[String(p.themeId)] = p.theme;
      if (r.type === 'theme.deleted') delete out[String(p.themeId)];
    }
  }
  return out;
}

export interface VfsEntry {
  path: string;
  mime: string;
  size: number;
  mtime: number;
  content?: string | undefined;
  sha256?: string | undefined;
}

export async function foldVfs(log: Log): Promise<VfsEntry[]> {
  const out = new Map<string, VfsEntry>();
  for (const aggregate of await log.aggregates(AGGREGATE_PREFIX.vfs)) {
    for (const r of await log.readAggregate(aggregate)) {
      if (!known(r)) continue;
      const p = r.payload as Record<string, unknown>;
      if (r.type === 'vfs.put') out.set(String(p.path), { path: String(p.path), mime: String(p.mime), size: Number(p.size), mtime: Number(p.mtime), content: p.content as string | undefined, sha256: p.sha256 as string | undefined });
      if (r.type === 'vfs.deleted') out.delete(String(p.path));
    }
  }
  return [...out.values()].sort((a, b) => (a.path < b.path ? -1 : 1));
}

/** Reassemble a blob from its chunk events; `undefined` until every chunk is present (C8). */
export async function foldBlob(log: Log, sha256: string): Promise<Uint8Array | undefined> {
  const rows = await log.readAggregate(`${AGGREGATE_PREFIX.blob}${sha256}`);
  const chunks = new Map<number, Uint8Array>();
  let n = 0;
  for (const r of rows) {
    if (r.type !== 'blob.chunk' || !known(r)) continue;
    const p = r.payload as { i: number; n: number; bytes: Uint8Array };
    n = p.n;
    chunks.set(p.i, p.bytes);
  }
  if (!n || chunks.size !== n) return undefined;
  const total = [...chunks.values()].reduce((s, c) => s + c.byteLength, 0);
  const out = new Uint8Array(total);
  let off = 0;
  for (let i = 0; i < n; i++) {
    const c = chunks.get(i);
    if (!c) return undefined;
    out.set(c, off);
    off += c.byteLength;
  }
  return out;
}
