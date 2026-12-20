'use client';
import { useEffect, useState } from 'react';
import type { Client } from '../client/client.js';
import { emptyConversation, foldConversationFrom, foldConversationList, foldKv, type ConversationListCache, type ConversationSummary, type ConversationView, type KvView } from '../client/fold.js';
import { AGGREGATE_PREFIX } from '../events.js';

/**
 * Run `step` one at a time: a call while it runs queues exactly one more run. Every hook refolds
 * through this, so an older IndexedDB read never lands after a newer one (no stale or backwards view).
 */
function serial(step: () => Promise<void>, alive: () => boolean): () => void {
  let queued = false;
  let running = false;
  return () => {
    queued = true;
    if (running) return;
    running = true;
    void (async () => {
      try {
        while (alive() && queued) {
          queued = false;
          await step();
        }
      } finally {
        running = false;
      }
    })();
  };
}

/** One conversation, folded incrementally on every broadcast for its aggregate (plan C14). */
export function useConversation(client: Client | undefined, conversationId: string | undefined): ConversationView | undefined {
  const [view, setView] = useState<ConversationView>();
  useEffect(() => {
    if (!client || !conversationId) return setView(undefined);
    let cur = emptyConversation(conversationId);
    let alive = true;
    const refold = serial(async () => {
      // foldConversationFrom never mutates `cur`: each new view is a new object whose changed
      // messages and parts are new too, so earlier views stay intact and memoized children update.
      cur = await foldConversationFrom(client.log, cur);
      if (alive) setView(cur);
    }, () => alive);
    refold();
    const off = client.subscribe((c) => {
      if (c.kind === 'append' && c.aggregate === `${AGGREGATE_PREFIX.conversation}${conversationId}`) refold();
    });
    return () => {
      alive = false;
      off();
    };
  }, [client, conversationId]);
  return view;
}

export function useConversationList(client: Client | undefined): ConversationSummary[] {
  const [list, setList] = useState<ConversationSummary[]>([]);
  useEffect(() => {
    if (!client) return setList([]); // never keep rendering a previous client's data
    let alive = true;
    const cache: ConversationListCache = new Map();
    const refold = serial(async () => {
      const l = await foldConversationList(client.log, cache);
      if (alive) setList(l);
    }, () => alive);
    refold();
    const off = client.subscribe((c) => {
      if (c.kind === 'append' && c.aggregate.startsWith(AGGREGATE_PREFIX.conversation)) refold();
    });
    return () => {
      alive = false;
      off();
    };
  }, [client]);
  return list;
}

/** The `app` aggregate as a key/value view. */
export function useKv(client: Client | undefined): KvView {
  const [kv, setKv] = useState<KvView>({ values: {}, throughSeq: 0 });
  useEffect(() => {
    if (!client) return setKv({ values: {}, throughSeq: 0 });
    let cur: KvView = { values: {}, throughSeq: 0 };
    let alive = true;
    const refold = serial(async () => {
      cur = await foldKv(client.log, cur);
      if (alive) setKv({ values: { ...cur.values }, throughSeq: cur.throughSeq });
    }, () => alive);
    refold();
    const off = client.subscribe((c) => {
      if (c.kind === 'append' && c.aggregate === AGGREGATE_PREFIX.app) refold();
    });
    return () => {
      alive = false;
      off();
    };
  }, [client]);
  return kv;
}

/** Honest pending count (plan C1): events not yet acked by the gateway, plus the diverged flag. */
export function usePending(client: Client | undefined, aggregate?: string): { pending: number; diverged: boolean } {
  const [state, setState] = useState({ pending: 0, diverged: false });
  useEffect(() => {
    if (!client) return setState({ pending: 0, diverged: false });
    let alive = true;
    const refresh = serial(async () => {
      const [pending, meta] = await Promise.all([client.pendingCount(aggregate), client.log.meta()]);
      if (alive) setState({ pending, diverged: Boolean(meta.diverged) });
    }, () => alive);
    refresh();
    const off = client.subscribe(() => refresh());
    return () => {
      alive = false;
      off();
    };
  }, [client, aggregate]);
  return state;
}
