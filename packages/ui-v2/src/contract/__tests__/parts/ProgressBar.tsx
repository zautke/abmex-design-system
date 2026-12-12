// Docgen for ProgressBar's parts (see ./docs.ts).
import { ProgressBar, type ProgressBarLabelProps } from '../../../components/ProgressBar/ProgressBar';
import type { Part } from './docs';

/** `ProgressBar.Label` (the ABMEX Label): names the progress bar (`aria-labelledby`). It renders inside a ProgressBar, usually in its render-function children. */
export const ProgressBarLabel = ProgressBar.Label as Part<ProgressBarLabelProps, {
  /**
   * Classes added after the identity class `abmex-ProgressBar-Label` and the ABMEX default
   * classes (dropped by `unstyled`).
   * @default 'abmex-ProgressBar-Label'
   */
  className?: ProgressBarLabelProps['className'];
}>;
