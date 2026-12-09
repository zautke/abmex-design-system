// ProgressList: an atom with dot parts on RAC ProgressList (an ordered list of
// steps with their status). Pattern-only RAC pieces are dot parts (CCC-6):
// Item (ProgressListItem), ItemContent (ProgressListItemContent).
import type { ReactElement, Ref } from 'react';
import {
  ProgressList as RACProgressList,
  ProgressListItem as RACProgressListItem,
  ProgressListItemContent as RACProgressListItemContent,
  type ProgressListItemContentProps as RACProgressListItemContentProps,
  type ProgressListItemProps as RACProgressListItemProps,
  type ProgressListProps as RACProgressListProps,
} from 'react-aria-components/ProgressList';
import { tv } from 'tailwind-variants';
import { createCompoundContext, mergeClassName, partOf, useDefaults, type StyleContract } from '../../contract/contract';

/** ProgressList's look as a recipe, one function per part (OD-1). */
export const progressListVariants = tv({
  slots: {
    root: 'm-0 flex list-none flex-col gap-2 p-0 text-sm text-fg',
    item: 'flex items-center gap-2 text-fg-muted data-current:text-fg data-current:font-medium data-completed:text-fg',
    itemContent: 'flex items-center gap-2',
  },
});
const styles = progressListVariants();

export type ProgressListOwnProps = StyleContract;

declare module '../../contract/contract' {
  interface ComponentDefaults { ProgressList?: ProgressListOwnProps }
}

export interface ProgressListProps<T = object> extends RACProgressListProps<T>, ProgressListOwnProps {
  /**
   * Classes added after the identity class `abmex-ProgressList` and the ABMEX default
   * classes (dropped by `unstyled`): a string, or a function of RAC's render state (OD-6).
   * @default 'abmex-ProgressList'
   */
  className?: RACProgressListProps<T>['className'];
  ref?: Ref<HTMLOListElement>;
}
export interface ProgressListItemProps extends RACProgressListItemProps {
  ref?: Ref<HTMLLIElement>;
}
export interface ProgressListItemContentProps extends RACProgressListItemContentProps {
  ref?: Ref<HTMLDivElement>;
}

const [Scope, usePart] = createCompoundContext<StyleContract>('ProgressList');

function Root<T>(input: ProgressListProps<T>) {
  const { unstyled, className, ...props } = useDefaults('ProgressList', input);
  return (
    <Scope value={{ unstyled }}>
      <RACProgressList<T> data-slot="progress-list" {...props} className={mergeClassName(className as string | undefined, unstyled, 'abmex-ProgressList', styles.root())} />
    </Scope>
  );
}

/** `ProgressList` (root) with `.Item` and `.ItemContent`. */
export const ProgressList = Object.assign(Root, {
  Item: partOf<ProgressListItemProps>(usePart, 'ProgressList', 'Item', RACProgressListItem, { rac: true, defaults: styles.item() }) as (props: ProgressListItemProps) => ReactElement,
  ItemContent: partOf<ProgressListItemContentProps>(usePart, 'ProgressList', 'ItemContent', RACProgressListItemContent, { rac: true, defaults: styles.itemContent() }) as (props: ProgressListItemContentProps) => ReactElement,
});
