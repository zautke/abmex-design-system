// Runtime ports the provider delivers to hooks and components. Every port is optional; a hook that
// needs one reads it from the bag and degrades gracefully when it is missing. Each port names only
// the fields it reads, so the consumer's richer record types satisfy them structurally.

/** A JSON-serialisable value. */
export type JsonValue = string | number | boolean | null | JsonValue[] | { [key: string]: JsonValue };

/** Persistence (IndexedDB, in-memory for tests). */
export interface PersistedConversation {
  id: string;
  title: string;
  updatedAt: number;
}
export interface PersistedItem {
  id: string;
  kind: string;
  conversationId: string;
  createdAt: number;
}
export interface PersistenceAdapter {
  listConversations(): Promise<PersistedConversation[]>;
  getConversation(id: string): Promise<PersistedConversation | undefined>;
  createConversation(seed: { title?: string }): Promise<PersistedConversation>;
  deleteConversation(id: string): Promise<void>;
  renameConversation(id: string, title: string): Promise<void>;
  appendItem(conversationId: string, item: PersistedItem): Promise<void>;
  /** Returns an unsubscribe function. */
  observeConversation(id: string, cb: (items: PersistedItem[]) => void): () => void;
}

/** Provider registry: configuration, probing and model discovery. */
export interface RegistryModel {
  id: string;
  providerId: string;
  providerName: string;
  displayName: string;
}
export interface RegistryProviderConfig {
  enabled: boolean;
  apiKey?: string;
  baseUrl?: string;
}
export interface RegistryProbeResult {
  status: 'connected' | 'disconnected' | 'unconfigured';
  models: RegistryModel[];
  error?: string;
  warning?: string;
}
export interface RegistryProviderState {
  id: string;
  name: string;
  status: 'unconfigured' | 'probing' | 'connected' | 'disconnected';
  config: RegistryProviderConfig;
  models: RegistryModel[];
}
export interface ProviderRegistryAdapter {
  list(): readonly RegistryProviderState[];
  getConfig(name: string): RegistryProviderConfig | undefined;
  setConfig(name: string, cfg: RegistryProviderConfig): Promise<void>;
  probe(name: string): Promise<RegistryProbeResult>;
  listModels(name: string): Promise<RegistryModel[]>;
  /** Returns an unsubscribe function. */
  subscribe(cb: (states: readonly RegistryProviderState[]) => void): () => void;
}

/** Tool execution. */
export interface ToolDescriptor {
  name: string;
  description: string;
  inputSchema: Record<string, JsonValue>;
}
export type ToolRuntimeEvent =
  | { type: 'thinking-delta'; text: string }
  | { type: 'text-delta'; text: string }
  | { type: 'tool-call-requested'; toolCallId: string; toolName: string; arguments: Record<string, JsonValue> }
  | { type: 'tool-call-completed'; toolCallId: string; toolName: string; result: JsonValue }
  | { type: 'final-message'; message: string }
  | { type: 'usage'; inputTokens: number; outputTokens: number; totalTokens: number }
  | { type: 'error'; message: string };
export interface ToolExecutorAdapter {
  listTools(): Promise<ToolDescriptor[]>;
  execute(name: string, args: Record<string, unknown>): Promise<unknown>;
  stream(name: string, args: Record<string, unknown>): AsyncIterable<ToolRuntimeEvent>;
}

/** MCP servers. */
export type McpServerStatus = 'online' | 'offline' | 'error' | 'companion-unavailable';
export interface McpServerInfo {
  name: string;
  status: McpServerStatus;
  transport: string;
}
export interface McpAdapter {
  listServers(): Promise<McpServerInfo[]>;
  getServerStatus(name: string): Promise<McpServerStatus>;
  invokeTool(server: string, tool: string, args: Record<string, unknown>): Promise<unknown>;
}

/** The active web page, as markdown. */
export interface WebPageContent {
  url: string;
  title: string;
  markdown: string;
}
export interface WebContextAdapter {
  getActivePageContent(): Promise<WebPageContent | null>;
  getActivePageHash(): Promise<string | null>;
}

/** Theme tokens: custom-property name to CSS value, plus the per-family anchors. */
export interface ThemeTokens {
  id: string;
  name: string;
  colors: Record<string, { l: number; c: number; h: number }>;
  /** Explicit overrides keyed by custom-property name to CSS value. Applied last. */
  overrides: Record<string, string>;
}
export interface ThemeTokenAdapter {
  getTheme(): ThemeTokens;
  setTheme(theme: Partial<ThemeTokens>): void;
  /** Returns an unsubscribe function. */
  subscribe(cb: (theme: ThemeTokens) => void): () => void;
}

/** The host's transport debug buffer, for a panel that shows what went over the wire. */
export type TransportDebugDirection = 'request' | 'response' | 'tool-call';
export type TransportDebugChannel = 'sse' | 'ndjson' | 'json' | 'tool';
export interface TransportDebugEntry {
  /** Stable key for React lists; synthesized when the source has no id. */
  id: string;
  /** Wall-clock ms timestamp. */
  ts: number;
  payload: unknown;
  direction?: TransportDebugDirection;
  channel?: TransportDebugChannel;
  /** Optional human-readable label (provider id, tool name, ...). */
  label?: string;
  sizeBytes?: number;
  /**
   * Optional owner of this entry (a conversation, a session, whatever the host scopes traffic by).
   * The buffer is global, so without this a panel shows every scope's traffic at once. Entries
   * that leave it unset are unattributable and are always shown.
   */
  scopeId?: string;
}
export interface TransportDebugAdapter {
  entries(): readonly TransportDebugEntry[];
  /** Returns an unsubscribe function. */
  subscribe(cb: (entries: readonly TransportDebugEntry[]) => void): () => void;
  /** Optional buffer clear; omit if the underlying source is read-only. */
  clear?(): void;
}
