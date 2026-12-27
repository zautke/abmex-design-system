// CF-32: one entry per component (`@abmex/ui-v2/TextField`). CF-05: the compound
// and its recipe are the runtime exports; parts are reached as `TextField.Part`.
export { TextField, textFieldVariants } from './TextField';
export type {
  TextFieldProps,
  TextFieldOwnProps,
  TextFieldLabelProps,
  TextFieldInputProps,
  TextFieldTextAreaProps,
  TextFieldDescriptionProps,
  TextFieldFieldErrorProps,
} from './TextField';
// RAC's contexts for TextField, re-exported unchanged (OD-4): the objects the RAC components inside read, so
// `<XContext.Provider>`, useContextProps and useSlottedContext work with the ABMEX components.
export { TextFieldContext } from 'react-aria-components/TextField';
