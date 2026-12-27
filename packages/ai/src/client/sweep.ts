import { AGGREGATE_PREFIX, PartState, TurnInterrupted, makeEvent, type EventEnvelope } from '../events.js';
import { foldConversation } from './fold.js';
import type { Log } from './log.js';

export const turnLockName = (turnId: string): string => `abmex-ai:turn:${turnId}`;

/**
 * Hold the turn lock for the whole turn (plan C13). Acquire it BEFORE appending `turn.started`;
 * the sweep can then never close a running turn.
 */
// ponytail: without Web Locks, turns held in this JS context only; no cross-tab exclusion there (none is possible without locks).
const heldWithoutLocks = new Set<string>();
const hasLocks = (): boolean => typeof navigator !== 'undefined' && !!navigator.locks;

export function withTurnLock<T>(turnId: string, run: () => Promise<T>): Promise<T> {
  if (!hasLocks()) {
    heldWithoutLocks.add(turnId);
    return run().finally(() => heldWithoutLocks.delete(turnId));
  }
  return navigator.locks.request(turnLockName(turnId), run) as Promise<T>;
}

export interface SweepResult {
  closed: string[];
  skippedHeld: string[];
}

/**
 * Close every turn that never reached a terminal event and whose lock is free. Check-and-act is
 * atomic under `{ ifAvailable: true }` (review N1): a running turn's lock is held, so it is skipped.
 * Open tool calls get a synthetic error so the model never sees an orphaned tool call.
 */
export async function sweepInterrupted(log: Log, conversationId: string, now = Date.now()): Promise<SweepResult> {
  const view = await foldConversation(log, conversationId);
  const result: SweepResult = { closed: [], skippedHeld: [] };
  for (const turn of Object.values(view.turns)) {
    if (turn.status !== 'open') continue;
    const closeIfOpen = async () => {
      const current = await foldConversation(log, conversationId);
      const currentTurn = current.turns[turn.turnId];
      if (!currentTurn || currentTurn.status !== 'open') return false;
      const events: EventEnvelope[] = [];
      const aggregate = `${AGGREGATE_PREFIX.conversation}${conversationId}`;
      const m = current.messages.find((x) => x.messageId === currentTurn.assistantMessageId);
      for (const part of m?.parts ?? []) {
        if (part.kind !== 'tool' || part.state === 'output-available' || part.state === 'output-error' || part.state === 'interrupted') continue;
        events.push(
          makeEvent(PartState, aggregate, { conversationId, messageId: currentTurn.assistantMessageId, partId: part.partId, state: 'interrupted', errorText: 'interrupted: the turn did not finish' }, now),
        );
      }
      events.push(makeEvent(TurnInterrupted, aggregate, { conversationId, turnId: currentTurn.turnId }, now));
      await log.append(events);
      return true;
    };
    const closed = await (hasLocks()
      ? navigator.locks.request(turnLockName(turn.turnId), { ifAvailable: true }, async (lock) => (lock ? closeIfOpen() : false))
      : heldWithoutLocks.has(turn.turnId) ? false : closeIfOpen());
    (closed ? result.closed : result.skippedHeld).push(turn.turnId);
  }
  return result;
}
