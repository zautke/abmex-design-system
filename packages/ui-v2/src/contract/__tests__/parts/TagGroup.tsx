// Docgen for TagGroup's parts (see ./docs.ts).
import {
  TagGroup,
  type TagGroupDescriptionProps,
  type TagGroupErrorMessageProps,
  type TagGroupLabelProps,
  type TagGroupListProps,
  type TagGroupRemoveProps,
  type TagGroupTagProps,
} from '../../../components/TagGroup/TagGroup';
import type { Part } from './docs';

/** `TagGroup.Label` (the ABMEX Label): names the TagGroup. It renders only inside a TagGroup, which links it to the list. */
export const TagGroupLabel = TagGroup.Label as Part<TagGroupLabelProps>;
/** `TagGroup.List` (RAC TagList): the list of `TagGroup.Tag`s, static or from `items`; `renderEmptyState` shows when there are none. It renders only inside a TagGroup. */
export const TagGroupList = TagGroup.List as Part<TagGroupListProps>;
/** `TagGroup.Tag` (RAC Tag): one tag, keyed by `id`, selectable and removable. It renders only inside `TagGroup.List`. */
export const TagGroupTag = TagGroup.Tag as Part<TagGroupTagProps>;
/** `TagGroup.Remove` (the ABMEX Button in RAC's `remove` slot): removes its tag (the TagGroup's `onRemove`), named by `aria-label`. It renders only inside a `TagGroup.Tag`. */
export const TagGroupRemove = TagGroup.Remove as Part<TagGroupRemoveProps>;
/** `TagGroup.Description` (the ABMEX Text in RAC's `description` slot): help text linked to the TagGroup. It renders only inside a TagGroup. */
export const TagGroupDescription = TagGroup.Description as Part<TagGroupDescriptionProps>;
/** `TagGroup.ErrorMessage` (the ABMEX Text in RAC's `errorMessage` slot): error text linked to the TagGroup (RAC TagGroup has no FieldError). It renders only inside a TagGroup. */
export const TagGroupErrorMessage = TagGroup.ErrorMessage as Part<TagGroupErrorMessageProps>;
