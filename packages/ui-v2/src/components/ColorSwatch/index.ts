// CF-32: one entry per component (`@abmex/ui-v2/ColorSwatch`).
export { ColorSwatch, colorSwatchVariants } from './ColorSwatch';
export type { ColorSwatchProps, ColorSwatchOwnProps } from './ColorSwatch';
// RAC's contexts for ColorSwatch, re-exported unchanged (OD-4): the objects the RAC components inside read, so
// `<XContext.Provider>`, useContextProps and useSlottedContext work with the ABMEX components.
export { ColorSwatchContext } from 'react-aria-components/ColorSwatch';
