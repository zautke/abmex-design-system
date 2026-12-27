// CF-32: one entry per component (`@abmex/ui-v2/Switch`).
export { Switch, SwitchButton, SwitchField, switchVariants } from './Switch';
export type { SwitchProps, SwitchOwnProps, SwitchPartSlotProps, SwitchButtonProps, SwitchFieldProps } from './Switch';
// RAC's contexts for Switch, re-exported unchanged (OD-4): the objects the RAC components inside read, so
// `<XContext.Provider>`, useContextProps and useSlottedContext work with the ABMEX components.
export { SwitchContext } from 'react-aria-components/Switch';
export { SwitchFieldContext } from 'react-aria-components';
