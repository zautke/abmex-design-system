// Docgen for Meter's parts (see ./docs.ts).
import { Meter, type MeterLabelProps } from '../../../components/Meter/Meter';
import type { Part } from './docs';

/** `Meter.Label` (the ABMEX Label): names the meter (`aria-labelledby`). It renders inside a Meter, usually in its render-function children. */
export const MeterLabel = Meter.Label as Part<MeterLabelProps, {
  /**
   * Classes added after the identity class `abmex-Meter-Label` and the ABMEX default
   * classes (dropped by `unstyled`).
   * @default 'abmex-Meter-Label'
   */
  className?: MeterLabelProps['className'];
}>;
