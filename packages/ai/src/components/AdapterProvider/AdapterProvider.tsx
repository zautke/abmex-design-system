// AdapterProvider: one React context delivering adapter ports to every hook and component that
// needs a runtime interface. One mount point, one mock object in tests. It renders no element and
// wraps no UI library, so there is nothing of HeroUI to replace: it is a plain context provider.
//
// All adapters are optional. Hooks that depend on a port read it from the bag and degrade
// gracefully when it is missing (a debug panel hides itself when `transportDebug` is absent).
import { createContext, useContext, type ReactNode } from 'react';
import type {
  McpAdapter,
  PersistenceAdapter,
  ProviderRegistryAdapter,
  ThemeTokenAdapter,
  ToolExecutorAdapter,
  TransportDebugAdapter,
  WebContextAdapter,
} from './adapters';

export interface RuntimeAdapters {
  persistence?: PersistenceAdapter;
  providers?: ProviderRegistryAdapter;
  tools?: ToolExecutorAdapter;
  mcp?: McpAdapter;
  webContext?: WebContextAdapter;
  theme?: ThemeTokenAdapter;
  transportDebug?: TransportDebugAdapter;
}

const AdapterContext = createContext<RuntimeAdapters | null>(null);

export interface AdapterProviderProps {
  value: RuntimeAdapters;
  children: ReactNode;
}

export function AdapterProvider({ value, children }: AdapterProviderProps) {
  return <AdapterContext.Provider value={value}>{children}</AdapterContext.Provider>;
}

/**
 * Reads the full adapter bag. Throws outside a AdapterProvider: fast failure beats silent
 * prop-drilling fallbacks.
 */
export function useRuntimeAdapters(): RuntimeAdapters {
  const ctx = useContext(AdapterContext);
  if (!ctx) {
    throw new Error('[@abmex/ai] useRuntimeAdapters() called outside <AdapterProvider>. Wrap the consuming tree in <AdapterProvider value={adapters}>.');
  }
  return ctx;
}

/**
 * Reads the adapter bag without throwing. Useful for components that only need to render
 * differently when no provider is mounted (stories, for one).
 */
export function useRuntimeAdaptersOptional(): RuntimeAdapters | null {
  return useContext(AdapterContext);
}
