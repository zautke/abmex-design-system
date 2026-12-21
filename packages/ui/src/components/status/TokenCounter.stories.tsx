import preview from '@abmex/storybook/preview';
import type { TokenUsage } from '../../types/conversation';
import { TokenCounter } from './TokenCounter';

const latest: TokenUsage = {
  providerId: 'provider-a',
  modelId: 'model-a',
  source: 'reported',
  inputTokens: 12_000,
  outputTokens: 400,
};

const cumulative: TokenUsage = {
  providerId: 'provider-a',
  modelId: 'model-a',
  source: 'reported',
  inputTokens: 48_600,
  outputTokens: 2_150,
};

const meta = preview.meta({
  title: 'ABMEX/UI/Status/TokenCounter',
  parameters: { docs: { subtitle: 'v1 (@abmex/ui), frozen; the current component is ABMEX/AI/Status/TokenCounter in @abmex/ai' } },
  component: TokenCounter,
  args: { latest, cumulative, unavailable: false },
  argTypes: { unavailable: { control: 'boolean' } },
});

/** Hover each group for the detail breakdown. */
export const Default = meta.story({});

/** Cache read and hit rate appear only when the provider reports cache fields. */
export const WithCache = meta.story({
  args: { latest: { ...latest, cacheReadInputTokens: 9_000, cacheWriteInputTokens: 1_000, noCacheInputTokens: 2_000 } },
});

export const WithReasoning = meta.story({
  args: { latest: { ...latest, outputTokens: 1_800, reasoningOutputTokens: 1_350 } },
});

export const WithCost = meta.story({
  args: { cumulative: { ...cumulative, cost: { total: 0.1234, input: 0.0972, output: 0.0262 } } },
});

export const TinyCost = meta.story({
  args: { cumulative: { ...cumulative, cost: { total: 0.0042, input: 0.003, output: 0.0012 } } },
});

/** `~` marks numbers the tokenizer estimated because the provider reported none. */
export const Estimated = meta.story({ args: { latest: { ...latest, source: 'estimated' } } });

/** A count the provider never reported renders as n/a; a reported zero renders as 0. */
export const PartiallyReported = meta.story({
  args: { latest: { providerId: 'provider-b', source: 'reported', outputTokens: 0 }, cumulative: null },
});

export const Everything = meta.story({
  args: {
    latest: {
      ...latest,
      source: 'partial',
      cacheReadInputTokens: 10_500,
      cacheWriteInputTokens: 600,
      reasoningOutputTokens: 220,
    },
    cumulative: { ...cumulative, cost: { total: 1.87, input: 1.2, cacheRead: 0.12, cacheWrite: 0.05, output: 0.5 } },
  },
});

export const Unavailable = meta.story({ args: { unavailable: true } });

/** No turn yet. */
export const NoUsage = meta.story({ args: { latest: null, cumulative: null } });
