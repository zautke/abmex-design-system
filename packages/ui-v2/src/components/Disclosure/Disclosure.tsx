// Disclosure: a compound on RAC Disclosure. RAC's root owns the state, the ids,
// the aria-expanded/aria-controls pair and the keyboard behaviour, and hands
// them to its children through contexts: ButtonContext (slot "trigger"), its
// panel context and DisclosureStateContext. ABMEX's parts only sit in those
// contexts; none of them re-implements what RAC provides.
//
// Parts (CCC-5, dot notation only):
// - Heading   the ABMEX Heading (RAC Heading, h3 by default; `level` changes it)
// - Trigger   the ABMEX Button in RAC's "trigger" slot, so this is a compound
// - Panel     RAC DisclosurePanel
// - Indicator ABMEX-added decorative chevron; mirrors RAC's data-expanded
import { useContext, type HTMLAttributes, type ReactElement, type Ref } from 'react';
import {
  Disclosure as RACDisclosure,
  DisclosurePanel as RACDisclosurePanel,
  DisclosureStateContext,
  type DisclosurePanelProps as RACDisclosurePanelProps,
  type DisclosurePanelRenderProps,
  type DisclosureProps as RACDisclosureProps,
  type DisclosureRenderProps,
} from 'react-aria-components/Disclosure';
import { tv } from 'tailwind-variants';
import { composeClassName, createCompoundContext, mergeClassName, partOf, useDefaults, type StyleContract } from '../../contract/contract';
import { Button, type ButtonProps } from '../Button/Button';
import { Heading as HeadingComponent, type HeadingProps } from '../Heading/Heading';

/** Disclosure's look as a recipe, one function per part (OD-1). */
export const disclosureVariants = tv({
  slots: {
    root: 'flex flex-col',
    heading: '',
    trigger: 'w-full justify-between',
    panel: 'px-3 pb-3 text-fg',
    indicator: 'inline-flex size-4 shrink-0 transition-transform duration-fast expanded:rotate-90',
  },
});
const styles = disclosureVariants();

/** The props ABMEX adds to RAC Disclosure. `unstyled` on the root reaches every part. */
export type DisclosureOwnProps = StyleContract;

declare module '../../contract/contract' {
  interface ComponentDefaults { Disclosure?: DisclosureOwnProps }
}

export interface DisclosureProps extends RACDisclosureProps, DisclosureOwnProps {
  /**
   * Classes added after the identity class `abmex-Disclosure` and the ABMEX default
   * classes (dropped by `unstyled`): a string, or a function of RAC's render state (OD-6).
   * @default 'abmex-Disclosure'
   */
  className?: RACDisclosureProps['className'];
  /** Reaches the wrapper `<div>` (a compound's root is its wrapper, CF-12). */
  ref?: Ref<HTMLDivElement>;
}
export type DisclosureHeadingProps = HeadingProps;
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

const Heading = partOf<DisclosureHeadingProps>(usePart, 'Disclosure', 'Heading', HeadingComponent, { defaults: styles.heading() });

const Trigger = partOf<DisclosureTriggerProps>(usePart, 'Disclosure', 'Trigger', Button as (props: DisclosureTriggerProps) => ReactElement, {
  slot: 'trigger',
  preset: { variant: 'ghost' },
  defaults: styles.trigger(),
});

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
      data-rac=""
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
