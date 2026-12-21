// TokenCounter: usage readout for the latest turn and the whole conversation. It renders only what
// a provider actually reported: `undefined` is "never reported" (n/a), not zero. A `~` marks a
// number the tokenizer estimated. The consumer hands over canonical usage records; this view
// does no arithmetic beyond formatting and the cache-hit ratio.
import type { HTMLAttributes, ReactNode, Ref } from 'react';
import { Icon } from '@abmex/ui-v2/Icon';
import { cn } from '../cn';

/** Where the numbers came from. `partial` = some reported, some derived. */
export type TokenCounterSource = 'reported' | 'estimated' | 'partial';

export interface TokenCounterCost {
  input?: number;
  output?: number;
  cacheRead?: number;
  cacheWrite?: number;
  total?: number;
}

/**
 * One scope of usage (a turn or a conversation). Every count is optional on purpose: `undefined`
 * means the provider never reported it, `0` means it reported zero. Structurally satisfied by the
 * consumer's own usage type; nothing here knows providers or conversations.
 */
export interface TokenCounterUsage {
  /** Billable prompt tokens, including cache reads and writes. */
  inputTokens?: number;
  noCacheInputTokens?: number;
  cacheReadInputTokens?: number;
  cacheWriteInputTokens?: number;
  outputTokens?: number;
  reasoningOutputTokens?: number;
  cost?: TokenCounterCost;
  source?: TokenCounterSource;
}

export interface TokenCounterProps extends Omit<HTMLAttributes<HTMLDivElement>, 'children'> {
  /** The newest turn. */
  latest: TokenCounterUsage | null;
  /** The whole conversation. */
  cumulative: TokenCounterUsage | null;
  /** The active provider reports no usage data. */
  unavailable?: boolean;
  /**
   * Classes added after the identity class `abmex-TokenCounter` and the default classes.
   * @default 'abmex-TokenCounter'
   */
  className?: string;
  ref?: Ref<HTMLDivElement>;
}

// Inline glyphs: the package carries no icon library, and these six are all it needs.
const GLYPHS = {
  up: <><path d="m5 12 7-7 7 7" /><path d="M12 19V5" /></>,
  down: <><path d="M12 5v14" /><path d="m19 12-7 7-7-7" /></>,
  bigUp: <path d="M12 4 5 12h4v8h6v-8h4z" />,
  bigDown: <path d="m12 20 7-8h-4V4H9v8H5z" />,
  cache: <><ellipse cx="12" cy="5" rx="9" ry="3" /><path d="M3 5v14a9 3 0 0 0 18 0V5" /><path d="M3 12a9 3 0 0 0 18 0" /></>,
  reasoning: <><path d="M9 18h6" /><path d="M10 22h4" /><path d="M12 2a7 7 0 0 0-4 12.7c.6.5 1 1.2 1 2V17h6v-.3c0-.8.4-1.5 1-2A7 7 0 0 0 12 2z" /></>,
} satisfies Record<string, ReactNode>;

function Glyph({ name }: { name: keyof typeof GLYPHS }) {
  return (
    <Icon className="size-3">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
        {GLYPHS[name]}
      </svg>
    </Icon>
  );
}

export function TokenCounter({ latest, cumulative, unavailable = false, className, ...props }: TokenCounterProps) {
  if (unavailable || (!latest && !cumulative)) {
    return (
      <div
        data-slot="token-counter"
        data-state="unavailable"
        {...props}
        className={cn('abmex-TokenCounter text-xs font-medium uppercase tracking-[0.14em] text-fg-muted', className)}
      >
        Tokens n/a
      </div>
    );
  }

  const estimated = latest?.source !== undefined && latest.source !== 'reported';
  const cacheRead = latest?.cacheReadInputTokens;
  const cacheWrite = latest?.cacheWriteInputTokens;
  const hitRate = cacheHitRate(latest);
  const cost = cumulative?.cost?.total;

  return (
    <div
      data-slot="token-counter"
      {...props}
      className={cn('abmex-TokenCounter flex items-center gap-3 text-xs font-medium text-fg-muted', className)}
    >
      <div role="group" className="flex items-center gap-1" aria-label="Latest roundtrip tokens" title={describe(latest)}>
        {estimated && <span role="img" aria-label="estimated">~</span>}
        <Glyph name="up" />
        <span>{formatTokenCount(latest?.inputTokens)}</span>
        <Glyph name="down" />
        <span>{formatTokenCount(latest?.outputTokens)}</span>
      </div>

      {(cacheRead !== undefined || cacheWrite !== undefined) && (
        <div
          role="group"
          className="flex items-center gap-1"
          aria-label="Prompt cache: tokens read and written"
          title={[
            `cache read ${formatTokenCount(cacheRead)}`,
            `cache write ${formatTokenCount(cacheWrite)}`,
            hitRate !== undefined ? `${hitRate}% of the prompt was cached` : null,
          ]
            .filter(Boolean)
            .join('\n')}
        >
          <Glyph name="cache" />
          <span>{formatTokenCount(cacheRead)}</span>
          {hitRate !== undefined && <span className="text-fg-muted">({hitRate}%)</span>}
        </div>
      )}

      {latest?.reasoningOutputTokens !== undefined && (
        <div role="group" className="flex items-center gap-1" aria-label="Reasoning tokens">
          <Glyph name="reasoning" />
          <span>{formatTokenCount(latest.reasoningOutputTokens)}</span>
        </div>
      )}

      <div role="group" className="flex items-center gap-1" aria-label="Cumulative conversation tokens">
        <Glyph name="bigUp" />
        <span>{formatTokenCount(cumulative?.inputTokens)}</span>
        <Glyph name="bigDown" />
        <span>{formatTokenCount(cumulative?.outputTokens)}</span>
      </div>

      {cost !== undefined && (
        <span role="group" aria-label="Conversation cost" title={describeCost(cumulative)}>
          {formatCost(cost)}
        </span>
      )}
    </div>
  );
}

/** Share of the prompt served from cache: the ratio, not just the count. */
function cacheHitRate(usage: TokenCounterUsage | null): number | undefined {
  if (!usage?.cacheReadInputTokens || !usage.inputTokens) return undefined;
  return Math.round((usage.cacheReadInputTokens / usage.inputTokens) * 100);
}

function describe(usage: TokenCounterUsage | null): string | undefined {
  if (!usage) return undefined;
  return [
    `input ${formatTokenCount(usage.inputTokens)}`,
    usage.noCacheInputTokens !== undefined ? `uncached ${formatTokenCount(usage.noCacheInputTokens)}` : null,
    `output ${formatTokenCount(usage.outputTokens)}`,
    usage.source && usage.source !== 'reported' ? `${usage.source} — not fully reported by the provider` : null,
  ]
    .filter(Boolean)
    .join('\n');
}

function describeCost(usage: TokenCounterUsage | null): string | undefined {
  const cost = usage?.cost;
  if (!cost) return undefined;
  return [
    cost.input !== undefined ? `input ${formatCost(cost.input)}` : null,
    cost.cacheRead !== undefined ? `cache read ${formatCost(cost.cacheRead)}` : null,
    cost.cacheWrite !== undefined ? `cache write ${formatCost(cost.cacheWrite)}` : null,
    cost.output !== undefined ? `output ${formatCost(cost.output)}` : null,
  ]
    .filter(Boolean)
    .join('\n');
}

function formatCost(value: number): string {
  if (value === 0) return '$0';
  return value < 0.01 ? `$${value.toFixed(4)}` : `$${value.toFixed(2)}`;
}

/** `undefined` is "not reported" and renders as n/a; 0 renders as 0. */
function formatTokenCount(value: number | undefined): string {
  if (value === undefined) return 'n/a';
  if (value >= 1_000) return `${(value / 1_000).toFixed(value >= 10_000 ? 0 : 1)}k`;
  return String(value);
}
