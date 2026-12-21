// Headless ChatPane state. Splits adapter consumption + JSON-view toggle
// out of the view component so external consumers can render the timeline
// + transport debug panel with their own layout.

import { useCallback, useMemo, useRef, useState, useSyncExternalStore } from 'react';
import { useRuntimeAdaptersOptional, type TransportDebugAdapter, type TransportDebugEntry } from '../AdapterProvider';

const EMPTY_ENTRIES: readonly TransportDebugEntry[] = Object.freeze([]);

/**
 * `T` is the consumer's timeline item type; the hook passes the history through and never reads it,
 * so it knows nothing about messages.
 */
export interface UseChatPaneControllerInput<T = unknown> {
  history: T[];
  /**
   * Controlled view mode. Omit both and the toggle is per-mount state, which
   * is fine for a page that never unmounts — but a sidepanel unmounts every
   * time it closes, so the host passes a persisted flag instead.
   */
  jsonFormat?: boolean | undefined;
  onToggleJsonFormat?: (() => void) | undefined;
  /**
   * Show only entries whose `scopeId` matches (plus unattributed ones). The
   * adapter's buffer spans the whole session, so a host that shows traffic
   * per conversation must say which one, or every conversation's requests pile
   * up in the same panel.
   *
   * `null` means "a scope applies, but nothing is open yet" — a new chat before
   * its first message. That must show an empty panel, not every scope's
   * traffic. Only `undefined` (the host does not scope at all) shows everything.
   */
  scopeId?: string | null | undefined;
}

export interface UseChatPaneControllerResult<T = unknown> {
  history: T[];
  /** True when the user toggled the verbatim JSON view. */
  isJsonFormat: boolean;
  toggleJsonFormat: () => void;
  /**
   * Snapshot of the optional TransportDebug adapter's entries. Treated as
   * immutable per the adapter contract — `TransportDebugAdapter.entries()`
   * MUST return a new reference (or stable one between subscribe callbacks)
   * for `useSyncExternalStore` to detect changes. The included buffer
   * implementation enforces this; third-party adapters must do the same.
   */
  transportEntries: readonly TransportDebugEntry[];
  /** Adapter handle (undefined when no provider is mounted or no adapter supplied). */
  transportAdapter: TransportDebugAdapter | undefined;
  /** Convenience: bound clear() or undefined when adapter doesn't expose one. */
  clearTransport: (() => void) | undefined;
}

function useTransportDebugEntries(
  adapter: TransportDebugAdapter | undefined,
): readonly TransportDebugEntry[] {
  // Defense-in-depth: cache the latest snapshot so a naive adapter that
  // returns a fresh `[]` (or any new array) on every `entries()` call cannot
  // induce an infinite render loop via useSyncExternalStore. We invalidate
  // the cache only when the adapter's subscribe callback fires. This honors
  // the React store contract (identity-stable snapshot between updates)
  // even when third-party adapters do not.
  const snapshotRef = useRef<readonly TransportDebugEntry[]>(EMPTY_ENTRIES);
  const dirtyRef = useRef(true);

  const { subscribe, getSnapshot } = useMemo(() => {
    // Adapter swap: force the next getSnapshot read to pull from the new
    // adapter rather than returning the stale cached snapshot.
    dirtyRef.current = true;
    return {
      subscribe(cb: () => void) {
        if (!adapter) return () => {};
        return adapter.subscribe(() => {
          dirtyRef.current = true;
          cb();
        });
      },
      getSnapshot(): readonly TransportDebugEntry[] {
        if (!adapter) return EMPTY_ENTRIES;
        if (dirtyRef.current) {
          snapshotRef.current = adapter.entries();
          dirtyRef.current = false;
        }
        return snapshotRef.current;
      },
    };
  }, [adapter]);

  return useSyncExternalStore(subscribe, getSnapshot, getSnapshot);
}

/**
 * Controller hook for ChatPane. Wraps adapter consumption + view-toggle state.
 * Scroll-anchor refs stay in the view itself — they're DOM-coupled and pulling
 * them into the hook would force consumers to plumb refs back into JSX.
 */
export function useChatPaneController<T = unknown>(
  input: UseChatPaneControllerInput<T>,
): UseChatPaneControllerResult<T> {
  const { history, jsonFormat, onToggleJsonFormat, scopeId } = input;
  const [uncontrolledJsonFormat, setUncontrolledJsonFormat] = useState(false);
  const isJsonFormat = jsonFormat ?? uncontrolledJsonFormat;

  const adapters = useRuntimeAdaptersOptional();
  const transportAdapter = adapters?.transportDebug;
  const allEntries = useTransportDebugEntries(transportAdapter);
  // Memoised on the snapshot's identity: the adapter contract promises a stable
  // reference between mutations, and a fresh array here on every render would
  // defeat that guarantee for every consumer downstream.
  const transportEntries = useMemo(
    () =>
      scopeId === undefined
        ? allEntries
        : // scopeId === null matches no attributed entry, which is the point:
          // a chat that does not exist yet has no traffic of its own.
          allEntries.filter((e) => e.scopeId === undefined || e.scopeId === scopeId),
    [allEntries, scopeId],
  );

  const toggleJsonFormat = useCallback(() => {
    if (onToggleJsonFormat) {
      onToggleJsonFormat();
      return;
    }
    setUncontrolledJsonFormat((v) => !v);
  }, [onToggleJsonFormat]);

  // Stable bound reference across renders. `bind` defends against adapters
  // that implement `clear()` as a method using `this`; useMemo keeps the
  // identity stable so consumers can use this as a React effect dep.
  const clearTransport = useMemo(
    () =>
      transportAdapter?.clear
        ? transportAdapter.clear.bind(transportAdapter)
        : undefined,
    [transportAdapter],
  );

  return {
    history,
    isJsonFormat,
    toggleJsonFormat,
    transportEntries,
    transportAdapter,
    clearTransport,
  };
}
