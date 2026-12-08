// Disclosure: a compound on RAC Disclosure. RAC's root owns the state, the ids,
// the aria-expanded/aria-controls pair and the keyboard behaviour, and hands
// them to its children through contexts: ButtonContext (slot "trigger"), its
// panel context and DisclosureStateContext. ABMEX's parts only sit in those
// contexts; none of them re-implements what RAC provides.
//
// Parts (CCC-5, dot notation only):
// - Heading   RAC Heading (h3 by default; `level` changes it)
// - Trigger   the ABMEX Button in RAC's "trigger" slot, so this is a compound
// - Panel     RAC DisclosurePanel
// - Indicator ABMEX-added decorative chevron; mirrors RAC's data-expanded
import { useContext, type HTMLAttributes, type Ref } from 'react';
import type { ButtonRenderProps } from 'react-aria-components';
import {
  Disclosure as RACDisclosure,
  DisclosurePanel as RACDisclosurePanel,
  DisclosureStateContext,
  type DisclosurePanelProps as RACDisclosurePanelProps,
  type DisclosurePanelRenderProps,
  type DisclosureProps as RACDisclosureProps,
  type DisclosureRenderProps,
} from 'react-aria-components/Disclosure';
import { Heading as RACHeading, type HeadingProps as RACHeadingProps } from 'react-aria-components/Heading';
import { tv } from 'tailwind-variants';
import { composeClassName, createCompoundContext, mergeClassName, useDefaults, type StyleContract } from '../../contract/contract';
import { Button, type ButtonProps } from '../Button/Button';

/** Disclosure's look as a recipe, one function per part (OD-1). */
export const disclosureVariants = tv({
  slots: {
    root: 'flex flex-col',
    heading: 'm-0 text-base',
    trigger: 'w-full justify-between',
    panel: 'px-3 pb-3 text-fg',
    indicator: 'inline-flex size-4 shrink-0 transition-transform duration-fast data-expanded:rotate-90',
  },
});
const styles = disclosureVariants();

/** The props ABMEX adds to RAC Disclosure. `unstyled` on the root reaches every part. */
export type DisclosureOwnProps = StyleContract;

export interface DisclosureProps extends RACDisclosureProps, DisclosureOwnProps {
  /** Reaches the wrapper `<div>` (a compound's root is its wrapper, CF-12). */
  ref?: Ref<HTMLDivElement>;
}
export interface DisclosureHeadingProps extends RACHeadingProps {
  ref?: Ref<HTMLHeadingElement>;
}
/** Every ABMEX Button prop except `slot`, which is always "trigger". */
export type DisclosureTriggerProps = Omit<ButtonProps, 'slot'>;
export interface DisclosurePanelProps extends RACDisclosurePanelProps {
  ref?: Ref<HTMLDivElement>;
}
export interface DisclosureIndicatorProps extends HTMLAttributes<HTMLSpanElement> {
  ref?: Ref<HTMLSpanElement>;
}

const [Scope, usePart] = createCompoundContext<StyleContract>('Disclosure');

function Root(input: DisclosureProps) {
  const { unstyled, className, ...props } = useDefaults('Disclosure', input);
  return (
    <Scope value={{ unstyled }}>
      <RACDisclosure
        data-slot="disclosure"
        {...props}
        className={composeClassName<DisclosureRenderProps>(className, unstyled, 'abmex-Disclosure', () => styles.root())}
      />
    </Scope>
  );
}

function Heading({ className, ...props }: DisclosureHeadingProps) {
  const { unstyled } = usePart('Heading');
  return <RACHeading data-slot="disclosure-heading" {...props} className={mergeClassName(className, unstyled, 'abmex-Disclosure-Heading', styles.heading())} />;
}

function Trigger({ className, ...props }: DisclosureTriggerProps) {
  const scope = usePart('Trigger');
  const unstyled = props.unstyled ?? scope.unstyled;
  return (
    <Button
      variant="ghost"
      {...props}
      unstyled={unstyled}
      slot="trigger"
      data-slot="disclosure-trigger"
      className={composeClassName<ButtonRenderProps>(className, unstyled, 'abmex-Disclosure-Trigger', () => styles.trigger())}
    />
  );
}

function Panel({ className, ...props }: DisclosurePanelProps) {
  const { unstyled } = usePart('Panel');
  return (
    <RACDisclosurePanel
      data-slot="disclosure-panel"
      {...props}
      className={composeClassName<DisclosurePanelRenderProps>(className, unstyled, 'abmex-Disclosure-Panel', () => styles.panel())}
    />
  );
}

function Indicator({ className, children, ...props }: DisclosureIndicatorProps) {
  const { unstyled } = usePart('Indicator');
  const state = useContext(DisclosureStateContext);
  return (
    <span
      aria-hidden="true"
      data-slot="disclosure-indicator"
      data-expanded={state?.isExpanded || undefined}
      {...props}
      className={mergeClassName(className, unstyled, 'abmex-Disclosure-Indicator', styles.indicator())}
    >
      {children ?? (
        <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" width="100%" height="100%">
          <path d="M6 3.5 10.5 8 6 12.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      )}
    </span>
  );
}

/** `Disclosure` (root) with `.Heading`, `.Trigger`, `.Panel`, `.Indicator`; parts are never exported flat (CF-05). */
export const Disclosure = Object.assign(Root, { Heading, Trigger, Panel, Indicator });
