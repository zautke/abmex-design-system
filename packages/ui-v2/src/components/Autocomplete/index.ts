// CF-32: `@abmex/ui-v2/Autocomplete`. RAC's Autocomplete renders no element:
// it connects a field (ABMEX SearchField or TextField) to a collection (ABMEX
// Menu or ListBox) through contexts, so it is re-exported unchanged (contract
// section 5, element-less RAC components). RAC's useFilter lives in
// hooks/useFilter and stays on this entry for compatibility (principle 9).
export { Autocomplete } from 'react-aria-components/Autocomplete';
export type { AutocompleteProps } from 'react-aria-components/Autocomplete';
export { useFilter } from '../../hooks/useFilter';
// RAC's contexts for Autocomplete, re-exported unchanged (OD-4): the objects the RAC components inside read, so
// `<XContext.Provider>`, useContextProps and useSlottedContext work with the ABMEX components.
export { AutocompleteContext, AutocompleteStateContext, FieldInputContext, SelectableCollectionContext } from 'react-aria-components/Autocomplete';
