// Docgen for Slider's parts (see ./docs.ts).
import { Slider, type SliderFillProps, type SliderLabelProps, type SliderOutputProps, type SliderThumbProps, type SliderTrackProps } from '../../../components/Slider/Slider';
import type { Part } from './docs';

/** `Slider.Label` (the ABMEX Label): names the slider. It renders inside a Slider. */
export const SliderLabel = Slider.Label as Part<SliderLabelProps>;
/** `Slider.Output` (RAC SliderOutput): shows the formatted value (`formatOptions` on the Slider). It renders inside a Slider. */
export const SliderOutput = Slider.Output as Part<SliderOutputProps>;
/** `Slider.Track` (RAC SliderTrack): the rail that holds the Fill and the Thumbs; pressing it moves the nearest thumb. It renders inside a Slider. */
export const SliderTrack = Slider.Track as Part<SliderTrackProps>;
/** `Slider.Fill` (RAC SliderFill): the filled span of the Track, from the minimum (or between two thumbs) to the value. It renders inside a Slider.Track. */
export const SliderFill = Slider.Fill as Part<SliderFillProps>;
/** `Slider.Thumb` (RAC SliderThumb): the draggable, keyboard-operable handle; one per value (`index`). It renders inside a Slider.Track. */
export const SliderThumb = Slider.Thumb as Part<SliderThumbProps>;
