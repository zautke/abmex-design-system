// CF-32: one entry per component (`@abmex/ui-v2/Slider`). CF-05: compound and recipe.
export { Slider, sliderVariants } from './Slider';
export type * from './Slider';
// RAC's contexts for Slider, re-exported unchanged (OD-4): the objects the RAC components inside read, so
// `<XContext.Provider>`, useContextProps and useSlottedContext work with the ABMEX components.
export { SliderContext, SliderFillContext, SliderOutputContext, SliderStateContext, SliderTrackContext } from 'react-aria-components/Slider';
