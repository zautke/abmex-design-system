import type { Key, ReactNode } from 'react';
import type { PrimitiveComponent, PrimitiveState, PropBag } from '../../primitives/foundation/contract';
import { TagGroupList, TagGroupRoot, TagRoot } from '@heroui/react';
import { createPart, createScope, usePart } from '../../internal/part';
import type { PartOwnProps, PartProps } from '../../internal/part';

export interface TagGroupItem { id?: Key; icon?: ReactNode; label: ReactNode }
export interface TagGroupOwnProps extends PartOwnProps {
  /** Shorthand for a list of tags; ignored when children are given. */
  tags?: TagGroupItem[];
  children?: ReactNode;
}
export type TagGroupProps = PartProps<'div'> & Omit<TagGroupOwnProps, keyof PartOwnProps>;
export type TagGroupTagProps = PartProps<'div'> & { id?: Key; textValue?: string };

const scope = createScope<{ unstyled: boolean }>('TagGroup');

const List = createPart(scope, 'List', { slot: 'tag-group-list', element: 'div', engine: TagGroupList, className: 'flex flex-wrap items-center gap-2' });
const Tag = createPart(scope, 'Tag', {
  slot: 'tag-group-tag', element: 'div', engine: TagRoot,
  className: 'inline-flex items-center gap-1 rounded-base border border-border bg-surface px-2 py-0.5 text-xs font-medium text-fg',
}) as unknown as PrimitiveComponent<'div', PartOwnProps & { id?: Key; textValue?: string }, PrimitiveState>;
const Icon = createPart(scope, 'Icon', { slot: 'tag-group-icon', element: 'span', className: 'inline-flex size-4 shrink-0 items-center justify-center' });

/** Keyboard-navigable list of tags. Needs an accessible name (`aria-label` or `aria-labelledby`). Parts: List, Tag, Icon. */
const Root = (({ tags, children, ...input }: PropBag & TagGroupOwnProps) => {
  const root = usePart(input, { slot: 'tag-group', element: 'div', engine: TagGroupRoot, className: 'flex flex-col gap-2' });
  const content = children ?? (
    <List>
      {tags?.map((tag, index) => (
        <Tag key={tag.id ?? index} id={tag.id ?? index} textValue={typeof tag.label === 'string' ? tag.label : undefined}>
          {tag.icon ? <Icon aria-hidden>{tag.icon}</Icon> : null}
          {tag.label}
        </Tag>
      ))}
    </List>
  );
  return <scope.Context value={{ unstyled: root.unstyled }}>{root.render({ ...root.props, children: content })}</scope.Context>;
}) as unknown as PrimitiveComponent<'div', TagGroupOwnProps, PrimitiveState>;

export const TagGroup = Object.assign(Root, { List, Tag, Icon });
