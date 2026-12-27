import preview from '@abmex/storybook/preview';
import { ContextWindowTracker, type ContextMeterValues } from './ContextWindowTracker';

// Window 200k, 2k reserved for output; `used` and `available` are consistent.
const meter = (used: number, overrides: Partial<ContextMeterValues> = {}): ContextMeterValues => {
  const window = 200_000;
  const reserved = 8_000;
  const available = Math.max(0, window - used - reserved);
  return {
    window,
    baseline: 3_200,
    used,
    reserved,
    available,
    percentAvailable: (available / window) * 100,
    estimated: false,
    ...overrides,
  };
};

const meta = preview.meta({
  title: 'ABMEX/UI/Status/ContextWindowTracker',
  parameters: { docs: { subtitle: 'v1 (@abmex/ui), frozen; the current component is ABMEX/AI/Status/ContextWindowTracker in @abmex/ai' } },
  component: ContextWindowTracker,
  args: { meter: meter(48_000), unavailable: false },
  argTypes: { unavailable: { control: 'boolean' } },
});

/** Hover for the breakdown: used, reserved, available, fixed prefix. */
export const Default = meta.story({});

export const Empty = meta.story({ args: { meter: meter(0, { baseline: 0 }) } });

/** At 25% or less left the bar turns to the warning tone. */
export const Warning = meta.story({ args: { meter: meter(144_000) } });

/** At 10% or less left the bar turns to the danger tone. */
export const Danger = meta.story({ args: { meter: meter(178_000) } });

export const Full = meta.story({ args: { meter: meter(192_000) } });

/** `~` marks a tokenizer estimate rather than a provider-reported size. */
export const Estimated = meta.story({ args: { meter: meter(60_000, { estimated: true }) } });

export const Unavailable = meta.story({ args: { unavailable: true } });

/** No reading yet, or a model with no known window. */
export const NoMeter = meta.story({ args: { meter: null } });

export const UnknownWindow = meta.story({ args: { meter: meter(10_000, { window: undefined }) } });
