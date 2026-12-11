// Docgen for ProgressList's parts (see ./docs.ts).
import { ProgressList, type ProgressListItemContentProps, type ProgressListItemProps } from '../../../components/ProgressList/ProgressList';
import type { Part } from './docs';

/** `ProgressList.Item` (RAC ProgressListItem): one step of a ProgressList, keyed by `id`; steps before the list's `selectedKey` are complete. It renders only inside a ProgressList. */
export const ProgressListItem = ProgressList.Item as Part<ProgressListItemProps>;
/** `ProgressList.ItemContent` (RAC ProgressListItemContent): the visible label and marker of a `ProgressList.Item`. It renders only inside an item. */
export const ProgressListItemContent = ProgressList.ItemContent as Part<ProgressListItemContentProps>;
