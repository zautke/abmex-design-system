// CF-32: `@abmex/ui-v2/ColorPicker`. RAC's ColorPicker renders no element: it
// holds one color and shares it with the ABMEX ColorArea, ColorSlider,
// ColorWheel, ColorField and ColorSwatchPicker inside it through contexts, so
// it is re-exported unchanged with RAC's parseColor (contract section 5).
export { ColorPicker, parseColor } from 'react-aria-components/ColorPicker';
export type { ColorPickerProps, Color } from 'react-aria-components/ColorPicker';
