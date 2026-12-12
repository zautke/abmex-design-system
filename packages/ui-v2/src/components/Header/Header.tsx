// Header: an atom on RAC Header, the heading of a ListBox or Menu section.
// RAC reuses it across collections, so it is a standalone component (CCC-6).
import type { Ref } from 'react';
import { Header as RACHeader, type HeaderProps as RACHeaderProps } from 'react-aria-components/Header';
import { tv } from 'tailwind-variants';
import { mergeClassName, useDefaults, type StyleContract } from '../../contract/contract';

/** Header's look as a recipe (OD-1). */
export const headerVariants = tv({ base: 'px-2 pt-2 pb-1 text-sm font-medium text-fg-muted' });

export type HeaderOwnProps = StyleContract;

declare module '../../contract/contract' {
  interface ComponentDefaults { Header?: HeaderOwnProps }
}

export interface HeaderProps extends RACHeaderProps, HeaderOwnProps {
  /**
   * Classes added after the identity class `abmex-Header` and the ABMEX default
   * classes (dropped by `unstyled`).
   * @default 'abmex-Header'
   */
  className?: RACHeaderProps['className'];
  ref?: Ref<HTMLElement>;
}

export function Header(input: HeaderProps) {
  const { unstyled, className, ...props } = useDefaults('Header', input);
  return <RACHeader data-slot="header" {...props} className={mergeClassName(className, unstyled, 'abmex-Header', headerVariants())} />;
}
