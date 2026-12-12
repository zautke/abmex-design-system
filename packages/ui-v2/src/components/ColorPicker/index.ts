// CF-32: `@abmex/ui-v2/ColorPicker`. RAC's ColorPicker renders no element: it
// holds one color and shares it with the ABMEX ColorArea, ColorSlider,
// ColorWheel, ColorField and ColorSwatchPicker inside it through contexts, so
// it is re-exported unchanged with RAC's parseColor (contract section 5).
export { ColorPicker, getColorChannels, parseColor } from 'react-aria-components/ColorPicker';
export type { ColorPickerProps, Color, ColorChannel, ColorSpace } from 'react-aria-components/ColorPicker';
// RAC's contexts for ColorPicker, re-exported unchanged (OD-4): the objects the RAC components inside read, so
// `<XContext.Provider>`, useContextProps and useSlottedContext work with the ABMEX components.
export { ColorPickerContext, ColorPickerStateContext } from 'react-aria-components/ColorPicker';
