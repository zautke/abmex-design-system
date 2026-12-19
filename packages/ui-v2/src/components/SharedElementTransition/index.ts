// CF-32: `@abmex/ui-v2/SharedElementTransition`. RAC's animation utility for
// custom selection indicators: SharedElementTransition renders no element and
// SharedElement has no look of its own (it carries the consumer's), so both
// are re-exported unchanged (contract section 5). ABMEX's styled indicator is
// SelectionIndicator.
export { SharedElementTransition, SharedElement } from 'react-aria-components/SharedElementTransition';
export type { SharedElementTransitionProps, SharedElementProps, SharedElementRenderProps } from 'react-aria-components/SharedElementTransition';
