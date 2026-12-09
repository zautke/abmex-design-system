// TagGroup: a compound on RAC TagGroup. RAC owns the collection, selection,
// removal (Backspace/Delete and the remove button), keyboard navigation and
// ids. Pattern-only RAC pieces are dot parts (CCC-6): List (TagList), Tag. The
// remove button is the ABMEX Button in RAC's "remove" slot, the label the ABMEX
// Label, help and error text the ABMEX Text in RAC's "description" and
// "errorMessage" slots (RAC TagGroup has no FieldError context).
//
// Parts: Label, List, Tag, Remove, Description, ErrorMessage.
import type { ReactElement, Ref } from 'react';
import {
  Tag as RACTag,
  TagGroup as RACTagGroup,
  TagList as RACTagList,
  type TagGroupProps as RACTagGroupProps,
  type TagListProps as RACTagListProps,
  type TagProps as RACTagProps,
} from 'react-aria-components/TagGroup';
import { tv } from 'tailwind-variants';
import { createCompoundContext, mergeClassName, partOf, useDefaults, type StyleContract } from '../../contract/contract';
import { Button, type ButtonProps } from '../Button/Button';
import { Label, type LabelProps } from '../Label/Label';
import { Text, type TextProps } from '../Text/Text';

/** TagGroup's look as a recipe, one function per part (OD-1). */
export const tagGroupVariants = tv({
  slots: {
    root: 'flex flex-col gap-1',
    label: '',
    list: 'flex flex-wrap gap-1',
    tag: [
      'inline-flex items-center gap-1 h-7 px-2 rounded-base border border-border bg-surface-2 text-sm text-fg cursor-default outline-none',
      'transition-colors duration-fast data-hovered:border-border-strong data-selected:bg-primary-soft data-selected:text-primary-soft-fg data-disabled:opacity-disabled',
    ],
    remove: 'h-5 px-1',
    description: 'text-sm',
    errorMessage: 'text-sm text-danger',
  },
});
const styles = tagGroupVariants();

export type TagGroupOwnProps = StyleContract;

declare module '../../contract/contract' {
  interface ComponentDefaults { TagGroup?: TagGroupOwnProps }
}

export interface TagGroupProps extends RACTagGroupProps, TagGroupOwnProps {
  /**
   * Classes added after the identity class `abmex-TagGroup` and the ABMEX default
   * classes (dropped by `unstyled`): a string, or a function of RAC's render state (OD-6).
   * @default 'abmex-TagGroup'
   */
  className?: RACTagGroupProps['className'];
  ref?: Ref<HTMLDivElement>;
}
export type TagGroupLabelProps = LabelProps;
export interface TagGroupListProps<T extends object = object> extends RACTagListProps<T> {
  ref?: Ref<HTMLDivElement>;
}
export interface TagGroupTagProps extends RACTagProps {
  ref?: Ref<HTMLDivElement>;
}
export type TagGroupRemoveProps = Omit<ButtonProps, 'slot'>;
export type TagGroupDescriptionProps = Omit<TextProps, 'slot'>;
export type TagGroupErrorMessageProps = Omit<TextProps, 'slot'>;

const [Scope, usePart] = createCompoundContext<StyleContract>('TagGroup');

function Root(input: TagGroupProps) {
  const { unstyled, className, ...props } = useDefaults('TagGroup', input);
  return (
    <Scope value={{ unstyled }}>
      <RACTagGroup data-slot="tag-group" {...props} className={mergeClassName(className, unstyled, 'abmex-TagGroup', styles.root())} />
    </Scope>
  );
}

/** `TagGroup` (root) with `.Label`, `.List`, `.Tag`, `.Remove`, `.Description`, `.ErrorMessage`. */
export const TagGroup = Object.assign(Root, {
  Label: partOf<TagGroupLabelProps>(usePart, 'TagGroup', 'Label', Label),
  List: partOf<TagGroupListProps>(usePart, 'TagGroup', 'List', RACTagList, { rac: true, defaults: styles.list() }) as <T extends object>(props: TagGroupListProps<T>) => ReactElement,
  Tag: partOf<TagGroupTagProps>(usePart, 'TagGroup', 'Tag', RACTag, { rac: true, defaults: styles.tag() }),
  Remove: partOf<TagGroupRemoveProps>(usePart, 'TagGroup', 'Remove', Button as (props: TagGroupRemoveProps) => ReactElement, {
    slot: 'remove',
    preset: { variant: 'ghost', size: 'sm' },
    defaults: styles.remove(),
  }),
  Description: partOf<TagGroupDescriptionProps>(usePart, 'TagGroup', 'Description', Text as (props: TagGroupDescriptionProps) => ReactElement, {
    slot: 'description',
    preset: { tone: 'muted' },
    defaults: styles.description(),
  }),
  ErrorMessage: partOf<TagGroupErrorMessageProps>(usePart, 'TagGroup', 'ErrorMessage', Text as (props: TagGroupErrorMessageProps) => ReactElement, {
    slot: 'errorMessage',
    defaults: styles.errorMessage(),
  }),
});
