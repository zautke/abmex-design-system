// ProgressBar: a compound on RAC ProgressBar (role progressbar). RAC computes
// the percentage and value text, supports indeterminate progress and labels
// it through LabelContext. Its visible bar is Meter's (track and fill as
// internal parts through `slotProps`), with an indeterminate animation.
//
// Parts: Label (ABMEX Label), Track and Fill (internal).
import type { ReactElement, Ref } from 'react';
import { composeRenderProps } from 'react-aria-components/composeRenderProps';
import { ProgressBar as RACProgressBar, type ProgressBarProps as RACProgressBarProps, type ProgressBarRenderProps } from 'react-aria-components/ProgressBar';
import { tv } from 'tailwind-variants';
import { composeClassName, createCompoundContext, partOf, useDefaults, type SlotPropsValue, type StyleContract } from '../../contract/contract';
import { Label, type LabelProps } from '../Label/Label';
import { meterVariants, renderBar, type MeterPartSlotProps } from '../Meter/Meter';

/** ProgressBar's look as a recipe (OD-1): Meter's, plus the indeterminate state. */
export const progressBarVariants = tv({ extend: meterVariants, slots: { root: 'data-[indeterminate]:[&_[data-slot=progress-bar-fill]]:w-1/3 data-[indeterminate]:[&_[data-slot=progress-bar-fill]]:animate-progress-indeterminate' } });
const styles = progressBarVariants();

export type ProgressBarOwnProps = StyleContract;

declare module '../../contract/contract' {
  interface ComponentDefaults { ProgressBar?: ProgressBarOwnProps }
}

export interface ProgressBarProps extends RACProgressBarProps, ProgressBarOwnProps {
  /**
   * Classes added after the identity class `abmex-ProgressBar` and the ABMEX default
   * classes (dropped by `unstyled`): a string, or a function of RAC's render state (OD-6).
   * @default 'abmex-ProgressBar'
   */
  className?: RACProgressBarProps['className'];
  ref?: Ref<HTMLDivElement>;
  /** The internally rendered track and fill: objects or functions of RAC's progress render state. */
  slotProps?: { track?: SlotPropsValue<MeterPartSlotProps, ProgressBarRenderProps>; fill?: SlotPropsValue<MeterPartSlotProps, ProgressBarRenderProps> };
}
export type ProgressBarLabelProps = LabelProps;

const [Scope, usePart] = createCompoundContext<StyleContract>('ProgressBar');

function Root(input: ProgressBarProps) {
  const { unstyled, className, children, slotProps, ...props } = useDefaults('ProgressBar', input);
  return (
    <Scope value={{ unstyled }}>
      <RACProgressBar
        data-slot="progress-bar"
        data-indeterminate={props.isIndeterminate || undefined}
        {...props}
        className={composeClassName<ProgressBarRenderProps>(className, unstyled, 'abmex-ProgressBar', () => styles.root())}
      >
        {composeRenderProps(children, (content, state) => (
          <>
            {content}
            {renderBar('ProgressBar', unstyled, slotProps as never, state)}
          </>
        ))}
      </RACProgressBar>
    </Scope>
  );
}

/** `ProgressBar` (root) with `.Label`; the bar is rendered by ProgressBar itself. */
export const ProgressBar = Object.assign(Root, {
  Label: partOf<ProgressBarLabelProps>(usePart, 'ProgressBar', 'Label', Label) as (props: ProgressBarLabelProps) => ReactElement,
});
