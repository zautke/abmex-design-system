// CF-32: one entry per component (`@abmex/ui-v2/Disclosure`). CF-05: the compound
// and its recipe are the runtime exports; parts are reached as `Disclosure.Part`.
export { Disclosure, disclosureVariants } from './Disclosure';
export type {
  DisclosureProps,
  DisclosureOwnProps,
  DisclosureHeadingProps,
  DisclosureTriggerProps,
  DisclosurePanelProps,
  DisclosureIndicatorProps,
} from './Disclosure';
// RAC's contexts for Disclosure, re-exported unchanged (OD-4): the objects the RAC components inside read, so
// `<XContext.Provider>`, useContextProps and useSlottedContext work with the ABMEX components.
export { DisclosureContext, DisclosureStateContext } from 'react-aria-components/Disclosure';
