// Docgen for Disclosure's parts (see ./docs.ts).
import { Disclosure, type DisclosureHeadingProps, type DisclosureIndicatorProps, type DisclosurePanelProps, type DisclosureTriggerProps } from '../../../components/Disclosure/Disclosure';
import type { Part } from './docs';

/**
 * `Disclosure.Heading` (the ABMEX Heading): the heading that holds the Trigger, so the
 * section shows in the document outline. It renders inside a Disclosure; `level` picks h1 to h6.
 */
export const DisclosureHeading = Disclosure.Heading as Part<DisclosureHeadingProps>;
/**
 * `Disclosure.Trigger` (the ABMEX Button in RAC's `trigger` slot): expands and collapses the
 * panel and carries `aria-expanded`. It renders inside a Disclosure, usually in its Heading.
 */
export const DisclosureTrigger = Disclosure.Trigger as Part<DisclosureTriggerProps>;
/**
 * `Disclosure.Indicator` (ABMEX, no RAC counterpart): the chevron that turns when the
 * Disclosure expands. It renders inside a Disclosure, usually in its Trigger; decorative (aria-hidden).
 */
export const DisclosureIndicator = Disclosure.Indicator as Part<DisclosureIndicatorProps>;
/**
 * `Disclosure.Panel` (RAC DisclosurePanel): the content the Trigger shows and hides,
 * labelled by the Trigger. It renders inside a Disclosure.
 */
export const DisclosurePanel = Disclosure.Panel as Part<DisclosurePanelProps>;
