// Docgen for ColorSlider's parts (see ./docs.ts).
import { ColorSlider, type ColorSliderLabelProps, type ColorSliderOutputProps, type ColorSliderTrackProps } from '../../../components/ColorSlider/ColorSlider';
import type { Part } from './docs';

/** `ColorSlider.Label` (the ABMEX Label, RAC Label): names the slider; defaults to the channel's name when left empty. It renders only inside a ColorSlider. */
export const ColorSliderLabel = ColorSlider.Label as Part<ColorSliderLabelProps, {
  /**
   * Classes added after the identity class `abmex-ColorSlider-Label` and the ABMEX default
   * classes (dropped by `unstyled`).
   * @default 'abmex-ColorSlider-Label'
   */
  className?: ColorSliderLabelProps['className'];
}>;
/** `ColorSlider.Output` (RAC SliderOutput): the channel's current value, formatted by locale. It renders only inside a ColorSlider. */
export const ColorSliderOutput = ColorSlider.Output as Part<ColorSliderOutputProps, {
  /**
   * Classes added after the identity class `abmex-ColorSlider-Output` and the ABMEX default
   * classes (dropped by `unstyled`).
   * @default 'abmex-ColorSlider-Output'
   */
  className?: ColorSliderOutputProps['className'];
}>;
/** `ColorSlider.Track` (RAC SliderTrack): the gradient of the channel, which holds the ColorThumb; pressing it moves the thumb. It renders only inside a ColorSlider. */
export const ColorSliderTrack = ColorSlider.Track as Part<ColorSliderTrackProps, {
  /**
   * Classes added after the identity class `abmex-ColorSlider-Track` and the ABMEX default
   * classes (dropped by `unstyled`).
   * @default 'abmex-ColorSlider-Track'
   */
  className?: ColorSliderTrackProps['className'];
}>;
