// Toolbar: an atom on RAC Toolbar. RAC owns arrow-key navigation between the controls inside it and its orientation (role toolbar).
import type { Ref } from 'react';
import { Toolbar as RACToolbar, type ToolbarProps as RACToolbarProps } from 'react-aria-components/Toolbar';
import { tv } from 'tailwind-variants';
import { atomOf, type StyleContract } from '../../contract/contract';

/** Toolbar's look as a recipe (OD-1). */
export const toolbarVariants = tv({ base: "flex items-center gap-1 data-[orientation=vertical]:flex-col data-[orientation=vertical]:items-stretch" });

export type ToolbarOwnProps = StyleContract;

declare module '../../contract/contract' {
  interface ComponentDefaults { Toolbar?: ToolbarOwnProps }
}

export interface ToolbarProps extends RACToolbarProps, ToolbarOwnProps {
  /**
   * Classes added after the identity class `abmex-Toolbar` and the ABMEX default
   * classes (dropped by `unstyled`): a string, or a function of RAC's render state (OD-6).
   * @default 'abmex-Toolbar'
   */
  className?: RACToolbarProps['className'];
  ref?: Ref<HTMLDivElement>;
}

export const Toolbar = atomOf<ToolbarProps, object>('Toolbar', RACToolbar, (own) => toolbarVariants(own), []);
