// @abmex/ui — public API.
//
// v0.2.0 reorganises the surface into families. Presentation lives in the
// package; persistence, transports, provider registries, and browser APIs do
// not. Where a component previously reached for one of those, its props now
// carry a `// WIRING:` note naming what the consumer must supply.
//
// HeroUI React is a peer so one React Aria instance owns focus and portals.
// Import @abmex/ui/styles.css for compiled styles, including HeroUI's styles.
// Optional compiler integration uses @heroui/styles then @abmex/ui/tailwind.css.

// ── Families ───────────────────────────────────────────────────────────────
export * from './components/chat';
export * from './components/composer';
export * from './components/status';
export * from './components/conversations';
export * from './components/settings';
export * from './components/theme';
export * from './components/tabs';
export * from './components/button-group';
export * from './components/theme-toggle';

// ── Components (one folder each) ──────────────────────────────────────────
export * from './components/Alert';
export * from './components/Avatar';
export * from './components/Badge';
export * from './components/Card';
export * from './components/EmptyState';
export * from './components/Image';
export * from './components/MetricCard';
export * from './components/Progress';
export * from './components/Separator';
export * from './components/Skeleton';
export * from './components/TagGroup';

// ── Primitives ─────────────────────────────────────────────────────────────
export { Text, Icon, Button, IconButton, BaseLayoutContainer, ComponentDefaultsProvider } from './primitives/foundation';
export type { TextProps, IconProps, ButtonProps, IconButtonProps, BaseLayoutContainerProps, ComponentDefaults, PrimitiveProps, PrimitiveComponent } from './primitives/foundation';
export { useButtonBehavior } from './primitives/foundation';
export { primitiveDescriptors, primitiveConfigurationSchema } from './primitives/foundation';
export type { ButtonBehaviorInput } from './primitives/foundation';
export { StatusDot } from './primitives/StatusDot';
export type { StatusDotProps, StatusTone } from './primitives/StatusDot';

export { CopyButton } from './primitives/CopyButton';
export type { CopyButtonProps } from './primitives/CopyButton';

export { cn } from './utils/cn';
export { phosphorPrism } from './utils/phosphorPrism';

// ── Layout + resilience ────────────────────────────────────────────────────
export { ErrorBoundary } from './components/ErrorBoundary';

export {
  LayoutContainer,
  AppRootLayoutContainer,
  HeaderLayoutContainer,
  BodyLayoutContainer,
  ChatColumnLayoutContainer,
  ChatMainLayoutContainer,
  InputLayoutContainer,
  OverlayLayoutContainer,
} from './components/layout/LayoutContainer';

// ── Hooks ──────────────────────────────────────────────────────────────────
export { useReadlineKeys } from './hooks/useReadlineKeys';
export { useTabIndent } from './hooks/useTabIndent';
export type { TabIndentSpaces } from './hooks/useTabIndent';

export { useChatPaneController } from './hooks/useChatPaneController';
export type {
  UseChatPaneControllerInput,
  UseChatPaneControllerResult,
} from './hooks/useChatPaneController';

export { useInputBarController, mergePromptHistory } from './hooks/useInputBarController';
export { prefersReducedMotion } from './utils/motion';
export type {
  UseInputBarControllerInput,
  UseInputBarControllerResult,
} from './hooks/useInputBarController';

// ── Provider + adapters ────────────────────────────────────────────────────
export {
  MerlynUIProvider,
  useMerlynAdapters,
  useMerlynAdaptersOptional,
} from './provider';
export type { MerlynUIAdapters, MerlynUIProviderProps } from './provider';

export type { PersistenceAdapter } from './adapters/persistence';
export type { ProviderRegistryAdapter } from './adapters/providerRegistry';
export type { ToolExecutorAdapter } from './adapters/toolExecutor';
export type { McpAdapter, McpServerInfo, McpServerStatus } from './adapters/mcp';
export type { WebContextAdapter, WebPageContent } from './adapters/webContext';
export type { ThemeTokenAdapter } from './adapters/theme';
export type {
  TransportDebugAdapter,
  TransportDebugEntry,
} from './adapters/transportDebug';

// ── Types ──────────────────────────────────────────────────────────────────
export {
  COLOR_FAMILIES,
  DEFAULT_HS,
  DEFAULT_LCH,
  DEFAULT_THEME,
  SHADES,
} from './types/theme';

export type {
  ChatRole,
  TokenUsage,
  ModelSnapshot,
  ChatMessage,
  ModelInfoMessage,
  OOCMessage,
  OOCMessageType,
  ConversationItem,
  Conversation,
  ConversationTitleSource,
  DbConversationItem,
} from './types/conversation';

export type {
  ProviderModel,
  ProviderStatus,
  ProviderConfig,
  ProviderProbeResult,
  ProviderState,
} from './types/provider';

export type { ColorFamily, ColorHS, ColorLCH, Theme } from './types/theme';
export {
  FAMILY_ANCHOR_ROLE,
  FAMILY_FILL_INK,
  ROLE_VAR_PREFIX,
  roleVar,
  contrastRatio,
  FAMILY_ROLE_DEFAULTS,
  deriveRole,
  familyRoleVars,
  formatOklch,
  isFamilyDefault,
  normalizeFamilyColors,
  parseColorToLch,
  sameColor,
  themeStylesheet,
} from './utils/themePalette';
export type { Twin } from './utils/themePalette';
export type { LayoutContainerProps } from './components/layout/LayoutContainer';

export type {
  JsonValue,
  CanonicalTool,
  CanonicalToolCall,
  CanonicalKernelMessage,
  RuntimeEvent,
} from './types/kernel';
