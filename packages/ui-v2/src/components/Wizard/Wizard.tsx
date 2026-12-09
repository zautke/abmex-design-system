// Wizard: a compound on RAC Wizard (a multi-step flow). RAC owns the current
// step, completion and the step-to-panel ARIA pairing. Pattern-only RAC pieces
// are dot parts (CCC-6): StepList (WizardStepList), Step (WizardStep), Panels
// (WizardPanels), Panel (WizardPanel). Previous and Next are the ABMEX Button
// in RAC's "previous" and "next" slots, which RAC disables at the ends.
import type { ReactElement, Ref } from 'react';
import {
  Wizard as RACWizard,
  WizardPanel as RACWizardPanel,
  WizardPanels as RACWizardPanels,
  WizardStep as RACWizardStep,
  WizardStepList as RACWizardStepList,
  type WizardPanelProps as RACWizardPanelProps,
  type WizardPanelsProps as RACWizardPanelsProps,
  type WizardProps as RACWizardProps,
  type WizardRenderProps,
  type WizardStepListProps as RACWizardStepListProps,
  type WizardStepProps as RACWizardStepProps,
} from 'react-aria-components/Wizard';
import { tv } from 'tailwind-variants';
import { composeClassName, createCompoundContext, partOf, useDefaults, type StyleContract } from '../../contract/contract';
import { Button, type ButtonProps } from '../Button/Button';

/** Wizard's look as a recipe, one function per part (OD-1). */
export const wizardVariants = tv({
  slots: {
    root: 'flex flex-col gap-3 text-fg',
    stepList: 'flex gap-2 text-sm',
    step: 'flex items-center gap-1 text-fg-muted data-current:text-fg data-current:font-medium data-completed:text-fg',
    panels: '',
    panel: 'outline-none',
    previous: '',
    next: '',
  },
});
const styles = wizardVariants();

export type WizardOwnProps = StyleContract;

declare module '../../contract/contract' {
  interface ComponentDefaults { Wizard?: WizardOwnProps }
}

export interface WizardProps extends RACWizardProps, WizardOwnProps {
  /**
   * Classes added after the identity class `abmex-Wizard` and the ABMEX default
   * classes (dropped by `unstyled`): a string, or a function of RAC's render state (OD-6).
   * @default 'abmex-Wizard'
   */
  className?: RACWizardProps['className'];
  ref?: Ref<HTMLDivElement>;
}
export interface WizardStepListProps<T extends object = object> extends RACWizardStepListProps<T> {
  ref?: Ref<HTMLDivElement>;
}
export interface WizardStepProps extends RACWizardStepProps {
  ref?: Ref<HTMLDivElement>;
}
export interface WizardPanelsProps<T extends object = object> extends RACWizardPanelsProps<T> {
  ref?: Ref<HTMLDivElement>;
}
export interface WizardPanelProps extends RACWizardPanelProps {
  ref?: Ref<HTMLDivElement>;
}
export type WizardStepButtonProps = Omit<ButtonProps, 'slot'>;

const [Scope, usePart] = createCompoundContext<StyleContract>('Wizard');

function Root(input: WizardProps) {
  const { unstyled, className, ...props } = useDefaults('Wizard', input);
  return (
    <Scope value={{ unstyled }}>
      <RACWizard data-slot="wizard" {...props} className={composeClassName<WizardRenderProps>(className, unstyled, 'abmex-Wizard', () => styles.root())} />
    </Scope>
  );
}

const step = (name: 'Previous' | 'Next') =>
  partOf<WizardStepButtonProps>(usePart, 'Wizard', name, Button as (props: WizardStepButtonProps) => ReactElement, {
    slot: name.toLowerCase(),
    preset: { variant: name === 'Next' ? 'solid' : 'outline' },
  });

/** `Wizard` (root) with `.StepList`, `.Step`, `.Panels`, `.Panel`, `.Previous`, `.Next`. */
export const Wizard = Object.assign(Root, {
  StepList: partOf<WizardStepListProps>(usePart, 'Wizard', 'StepList', RACWizardStepList, { rac: true, defaults: styles.stepList() }) as <T extends object>(props: WizardStepListProps<T>) => ReactElement,
  Step: partOf<WizardStepProps>(usePart, 'Wizard', 'Step', RACWizardStep, { rac: true, defaults: styles.step() }),
  Panels: partOf<WizardPanelsProps>(usePart, 'Wizard', 'Panels', RACWizardPanels, { rac: true, defaults: styles.panels() }) as <T extends object>(props: WizardPanelsProps<T>) => ReactElement,
  Panel: partOf<WizardPanelProps>(usePart, 'Wizard', 'Panel', RACWizardPanel, { rac: true, defaults: styles.panel() }),
  Previous: step('Previous'),
  Next: step('Next'),
});
