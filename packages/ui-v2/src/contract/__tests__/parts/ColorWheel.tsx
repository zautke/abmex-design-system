// Docgen for ColorWheel's parts (see ./docs.ts).
import { ColorWheel, type ColorWheelTrackProps } from '../../../components/ColorWheel/ColorWheel';
import type { Part } from './docs';

/** `ColorWheel.Track` (RAC ColorWheelTrack): the hue ring between the wheel's `innerRadius` and `outerRadius`; pressing it moves the ColorThumb. It renders only inside a ColorWheel. */
export const ColorWheelTrack = ColorWheel.Track as Part<ColorWheelTrackProps>;
