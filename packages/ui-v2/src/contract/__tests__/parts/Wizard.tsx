// Docgen for Wizard's parts (see ./docs.ts).
import { Wizard, type WizardPanelProps, type WizardPanelsProps, type WizardStepButtonProps, type WizardStepListProps, type WizardStepProps } from '../../../components/Wizard/Wizard';
import type { Part } from './docs';

/** `Wizard.StepList` (RAC WizardStepList): the ordered list of steps, a tab list keyed by step `id`. It renders only inside a Wizard. */
export const WizardStepList = Wizard.StepList as Part<WizardStepListProps>;
/** `Wizard.Step` (RAC WizardStep): one step in the StepList; selecting it shows the Panel with the same `id`. It renders only inside a Wizard.StepList. */
export const WizardStep = Wizard.Step as Part<WizardStepProps>;
/** `Wizard.Panels` (RAC WizardPanels): holds one Panel per step and shows the selected one. It renders only inside a Wizard. */
export const WizardPanels = Wizard.Panels as Part<WizardPanelsProps>;
/** `Wizard.Panel` (RAC WizardPanel): the content of one step, matched to its Step by `id`. It renders only inside a Wizard.Panels. */
export const WizardPanel = Wizard.Panel as Part<WizardPanelProps>;
/** `Wizard.Previous` (the ABMEX Button in RAC's `previous` slot): moves to the previous step. It renders inside a Wizard. */
export const WizardPrevious = Wizard.Previous as Part<WizardStepButtonProps>;
/** `Wizard.Next` (the ABMEX Button in RAC's `next` slot): moves to the next step. It renders inside a Wizard. */
export const WizardNext = Wizard.Next as Part<WizardStepButtonProps>;
