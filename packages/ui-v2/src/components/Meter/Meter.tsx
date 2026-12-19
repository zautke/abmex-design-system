// Meter: a compound on RAC Meter (role meter). RAC computes the percentage and
// the localized value text and labels the meter through LabelContext. ABMEX
// draws the visible track and fill itself, so they are internal parts,
// configured through `slotProps.track` and `slotProps.fill` (OD-2). Children
// may be RAC's render function to show `valueText`.
//
// Parts: Label (ABMEX Label), Track and Fill (internal).
import type { HTMLAttributes, ReactElement, Ref } from 'react';
import { composeRenderProps } from 'react-aria-components/composeRenderProps';
import { Meter as RACMeter, type MeterProps as RACMeterProps, type MeterRenderProps } from 'react-aria-components/Meter';
import { tv } from 'tailwind-variants';
import { cn, composeClassName, createCompoundContext, mergeSlotProps, partOf, useDefaults, type SlotPropsValue, type StyleContract } from '../../contract/contract';
import { Label, type LabelProps } from '../Label/Label';

/** Meter's look as a recipe, one function per part (OD-1). ProgressBar reuses it. */
export const meterVariants = tv({
  slots: {
    root: 'grid grid-cols-[1fr_auto] items-center gap-x-2 gap-y-1 text-sm text-fg',
    label: '',
    track: 'col-span-2 block h-2 w-full overflow-hidden rounded-base bg-surface-3',
    fill: 'block h-full rounded-base bg-primary transition-[width] duration-base',
  },
});
const styles = meterVariants();

export type MeterOwnProps = StyleContract;

declare module '../../contract/contract' {
  interface ComponentDefaults { Meter?: MeterOwnProps }
}

/** DOM props for the visible track and fill. */
export type MeterPartSlotProps = HTMLAttributes<HTMLSpanElement>;

export interface MeterProps extends RACMeterProps, MeterOwnProps {
  /**
   * Classes added after the identity class `abmex-Meter` and the ABMEX default
   * classes (dropped by `unstyled`): a string, or a function of RAC's render state (OD-6).
   * @default 'abmex-Meter'
   */
  className?: RACMeterProps['className'];
  ref?: Ref<HTMLDivElement>;
  /** The internally rendered track and fill: objects or functions of RAC's meter render state. */
  slotProps?: { track?: SlotPropsValue<MeterPartSlotProps, MeterRenderProps>; fill?: SlotPropsValue<MeterPartSlotProps, MeterRenderProps> };
}
export type MeterLabelProps = LabelProps;

const [Scope, usePart] = createCompoundContext<StyleContract>('Meter');

/** The visible bar shared by Meter and ProgressBar: track and fill, both internal parts. */
export function renderBar(
  component: 'Meter' | 'ProgressBar',
  unstyled: boolean | undefined,
  slotProps: MeterProps['slotProps'],
  state: { percentage?: number; isIndeterminate?: boolean },
) {
  const slot = component === 'Meter' ? 'meter' : 'progress-bar';
  return (
    <span {...mergeSlotProps({ 'data-slot': `${slot}-track`, className: cn(`abmex-${component}-Track`, !unstyled && styles.track()) }, slotProps?.track, state as MeterRenderProps)}>
      <span
        {...mergeSlotProps(
          { 'data-slot': `${slot}-fill`, className: cn(`abmex-${component}-Fill`, !unstyled && styles.fill()), // Indeterminate progress has no value: its width belongs to the recipe, so no inline size competes with it.
          style: state.isIndeterminate ? undefined : { inlineSize: `${state.percentage ?? 0}%` } },
          slotProps?.fill,
          state as MeterRenderProps,
        )}
      />
    </span>
  );
}

function Root(input: MeterProps) {
  const { unstyled, className, children, slotProps, ...props } = useDefaults('Meter', input);
  return (
    <Scope value={{ unstyled }}>
      <RACMeter data-slot="meter" {...props} className={composeClassName<MeterRenderProps>(className, unstyled, 'abmex-Meter', () => styles.root())}>
        {composeRenderProps(children, (content, state) => (
          <>
            {content}
            {renderBar('Meter', unstyled, slotProps, state)}
          </>
        ))}
      </RACMeter>
    </Scope>
  );
}

/** `Meter` (root) with `.Label`; the bar is rendered by Meter itself. */
export const Meter = Object.assign(Root, {
  Label: partOf<MeterLabelProps>(usePart, 'Meter', 'Label', Label) as (props: MeterLabelProps) => ReactElement,
});
