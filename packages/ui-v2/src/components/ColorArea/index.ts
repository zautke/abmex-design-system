// CF-32: one entry per component (`@abmex/ui-v2/ColorArea`).
export { ColorArea, colorAreaVariants } from './ColorArea';
export type { ColorAreaProps, ColorAreaOwnProps } from './ColorArea';
// RAC's contexts for ColorArea, re-exported unchanged (OD-4): the objects the RAC components inside read, so
// `<XContext.Provider>`, useContextProps and useSlottedContext work with the ABMEX components.
export { ColorAreaContext, ColorAreaStateContext } from 'react-aria-components/ColorArea';
