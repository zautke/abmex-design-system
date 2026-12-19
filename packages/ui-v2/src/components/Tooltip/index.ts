// CF-32: one entry per component (`@abmex/ui-v2/Tooltip`). Also RAC's element-less TooltipTrigger.
export { Tooltip, tooltipVariants, TooltipTrigger } from './Tooltip';
export type { TooltipProps, TooltipOwnProps, TooltipArrowProps, TooltipTriggerProps } from './Tooltip';
// RAC's contexts for Tooltip, re-exported unchanged (OD-4): the objects the RAC components inside read, so
// `<XContext.Provider>`, useContextProps and useSlottedContext work with the ABMEX components.
export { TooltipContext, TooltipTriggerStateContext } from 'react-aria-components/Tooltip';
