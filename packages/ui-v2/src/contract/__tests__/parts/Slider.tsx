// Docgen for Slider's parts (see ./docs.ts).
import { Slider, type SliderFillProps, type SliderLabelProps, type SliderOutputProps, type SliderThumbProps, type SliderTrackProps } from '../../../components/Slider/Slider';
import type { Part } from './docs';

/** `Slider.Label` (the ABMEX Label): names the slider. It renders inside a Slider. */
export const SliderLabel = Slider.Label as Part<SliderLabelProps, {
  /**
   * Classes added after the identity class `abmex-Slider-Label` and the ABMEX default
   * classes (dropped by `unstyled`).
   * @default 'abmex-Slider-Label'
   */
  className?: SliderLabelProps['className'];
}>;
/** `Slider.Output` (RAC SliderOutput): shows the formatted value (`formatOptions` on the Slider). It renders inside a Slider. */
export const SliderOutput = Slider.Output as Part<SliderOutputProps, {
  /**
   * Classes added after the identity class `abmex-Slider-Output` and the ABMEX default
   * classes (dropped by `unstyled`).
   * @default 'abmex-Slider-Output'
   */
  className?: SliderOutputProps['className'];
}>;
/** `Slider.Track` (RAC SliderTrack): the rail that holds the Fill and the Thumbs; pressing it moves the nearest thumb. It renders inside a Slider. */
export const SliderTrack = Slider.Track as Part<SliderTrackProps, {
  /**
   * Classes added after the identity class `abmex-Slider-Track` and the ABMEX default
   * classes (dropped by `unstyled`).
   * @default 'abmex-Slider-Track'
   */
  className?: SliderTrackProps['className'];
}>;
/** `Slider.Fill` (RAC SliderFill): the filled span of the Track, from the minimum (or between two thumbs) to the value. It renders inside a Slider.Track. */
export const SliderFill = Slider.Fill as Part<SliderFillProps, {
  /**
   * Classes added after the identity class `abmex-Slider-Fill` and the ABMEX default
   * classes (dropped by `unstyled`).
   * @default 'abmex-Slider-Fill'
   */
  className?: SliderFillProps['className'];
}>;
/** `Slider.Thumb` (RAC SliderThumb): the draggable, keyboard-operable handle; one per value (`index`). It renders inside a Slider.Track. */
export const SliderThumb = Slider.Thumb as Part<SliderThumbProps, {
  /**
   * Classes added after the identity class `abmex-Slider-Thumb` and the ABMEX default
   * classes (dropped by `unstyled`).
   * @default 'abmex-Slider-Thumb'
   */
  className?: SliderThumbProps['className'];
}>;
