// CF-32: `@abmex/ui-v2/Autocomplete`. RAC's Autocomplete renders no element:
// it connects a field (ABMEX SearchField or TextField) to a collection (ABMEX
// Menu or ListBox) through contexts, so it is re-exported unchanged, with RAC's
// useFilter (contract section 5, element-less RAC components).
export { Autocomplete, useFilter } from 'react-aria-components/Autocomplete';
export type { AutocompleteProps } from 'react-aria-components/Autocomplete';
