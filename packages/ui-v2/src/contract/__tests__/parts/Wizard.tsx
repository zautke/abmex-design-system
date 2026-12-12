// Docgen for Wizard's parts (see ./docs.ts).
import { Wizard, type WizardPanelProps, type WizardPanelsProps, type WizardStepButtonProps, type WizardStepListProps, type WizardStepProps } from '../../../components/Wizard/Wizard';
import type { Part } from './docs';

/** `Wizard.StepList` (RAC WizardStepList): the ordered list of steps, a tab list keyed by step `id`. It renders only inside a Wizard. */
export const WizardStepList = Wizard.StepList as Part<WizardStepListProps, {
  /**
   * Classes added after the identity class `abmex-Wizard-StepList` and the ABMEX default
   * classes (dropped by `unstyled`).
   * @default 'abmex-Wizard-StepList'
   */
  className?: WizardStepListProps['className'];
}>;
/** `Wizard.Step` (RAC WizardStep): one step in the StepList; selecting it shows the Panel with the same `id`. It renders only inside a Wizard.StepList. */
export const WizardStep = Wizard.Step as Part<WizardStepProps, {
  /**
   * Classes added after the identity class `abmex-Wizard-Step` and the ABMEX default
   * classes (dropped by `unstyled`).
   * @default 'abmex-Wizard-Step'
   */
  className?: WizardStepProps['className'];
}>;
/** `Wizard.Panels` (RAC WizardPanels): holds one Panel per step and shows the selected one. It renders only inside a Wizard. */
export const WizardPanels = Wizard.Panels as Part<WizardPanelsProps, {
  /**
   * Classes added after the identity class `abmex-Wizard-Panels` and the ABMEX default
   * classes (dropped by `unstyled`).
   * @default 'abmex-Wizard-Panels'
   */
  className?: WizardPanelsProps['className'];
}>;
/** `Wizard.Panel` (RAC WizardPanel): the content of one step, matched to its Step by `id`. It renders only inside a Wizard.Panels. */
export const WizardPanel = Wizard.Panel as Part<WizardPanelProps, {
  /**
   * Classes added after the identity class `abmex-Wizard-Panel` and the ABMEX default
   * classes (dropped by `unstyled`).
   * @default 'abmex-Wizard-Panel'
   */
  className?: WizardPanelProps['className'];
}>;
/** `Wizard.Previous` (the ABMEX Button in RAC's `previous` slot): moves to the previous step. It renders inside a Wizard. */
export const WizardPrevious = Wizard.Previous as Part<WizardStepButtonProps, {
  /**
   * Classes added after the identity class `abmex-Wizard-Previous` and the ABMEX default
   * classes (dropped by `unstyled`).
   * @default 'abmex-Wizard-Previous'
   */
  className?: WizardStepButtonProps['className'];
}>;
/** `Wizard.Next` (the ABMEX Button in RAC's `next` slot): moves to the next step. It renders inside a Wizard. */
export const WizardNext = Wizard.Next as Part<WizardStepButtonProps, {
  /**
   * Classes added after the identity class `abmex-Wizard-Next` and the ABMEX default
   * classes (dropped by `unstyled`).
   * @default 'abmex-Wizard-Next'
   */
  className?: WizardStepButtonProps['className'];
}>;
