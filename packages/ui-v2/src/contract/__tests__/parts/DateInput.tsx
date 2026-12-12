// Docgen for DateInput's parts (see ./docs.ts).
import { DateInput, type DateInputSegmentProps } from '../../../components/DateInput/DateInput';
import type { Part } from './docs';

/**
 * `DateInput.Segment` (RAC DateSegment): one editable unit of a date or time (day, month, year,
 * hour, …) or a literal separator. DateInput's child function renders one per segment RAC hands it;
 * it renders only inside a DateInput.
 */
export const DateInputSegment = DateInput.Segment as Part<DateInputSegmentProps, {
  /**
   * Classes added after the identity class `abmex-DateInput-Segment` and the ABMEX default
   * classes (dropped by `unstyled`).
   * @default 'abmex-DateInput-Segment'
   */
  className?: DateInputSegmentProps['className'];
}>;
