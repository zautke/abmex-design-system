// ResizableTableContainer: an atom on RAC ResizableTableContainer, the
// scrolling wrapper that gives a Table's ColumnResizers their resize state.
import type { Ref } from 'react';
import { ResizableTableContainer as RACResizableTableContainer, type ResizableTableContainerProps as RACResizableTableContainerProps } from 'react-aria-components/Table';
import { tv } from 'tailwind-variants';
import { atomOf, type StyleContract } from '../../contract/contract';

/** ResizableTableContainer's look as a recipe (OD-1). */
export const resizableTableContainerVariants = tv({ base: 'relative w-full overflow-auto' });

export type ResizableTableContainerOwnProps = StyleContract;

declare module '../../contract/contract' {
  interface ComponentDefaults { ResizableTableContainer?: ResizableTableContainerOwnProps }
}

export interface ResizableTableContainerProps extends RACResizableTableContainerProps, ResizableTableContainerOwnProps {
  /**
   * Classes added after the identity class `abmex-ResizableTableContainer` and the ABMEX default
   * classes (dropped by `unstyled`): a string, or a function of RAC's render state (OD-6).
   * @default 'abmex-ResizableTableContainer'
   */
  className?: RACResizableTableContainerProps['className'];
  ref?: Ref<HTMLDivElement>;
}

export const ResizableTableContainer = atomOf<ResizableTableContainerProps>('ResizableTableContainer', RACResizableTableContainer, () => resizableTableContainerVariants());
