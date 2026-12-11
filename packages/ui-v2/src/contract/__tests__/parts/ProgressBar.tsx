// Docgen for ProgressBar's parts (see ./docs.ts).
import { ProgressBar, type ProgressBarLabelProps } from '../../../components/ProgressBar/ProgressBar';
import type { Part } from './docs';

/** `ProgressBar.Label` (the ABMEX Label): names the progress bar (`aria-labelledby`). It renders inside a ProgressBar, usually in its render-function children. */
export const ProgressBarLabel = ProgressBar.Label as Part<ProgressBarLabelProps>;
