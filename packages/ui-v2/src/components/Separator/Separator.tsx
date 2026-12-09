// Separator: an atom on RAC Separator. RAC reuses it in Menu, ListBox and
// Toolbar (orientation from context), so it is a standalone component.
import type { Ref } from 'react';
import { Separator as RACSeparator, type SeparatorProps as RACSeparatorProps } from 'react-aria-components/Separator';
import { tv } from 'tailwind-variants';
import { mergeClassName, useDefaults, type StyleContract } from '../../contract/contract';

/** Separator's look as a recipe (OD-1). */
export const separatorVariants = tv({
  base: 'shrink-0 border-0 bg-border data-[orientation=horizontal]:h-(--border-width) data-[orientation=horizontal]:w-full data-[orientation=vertical]:w-(--border-width) data-[orientation=vertical]:self-stretch',
});

export type SeparatorOwnProps = StyleContract;

declare module '../../contract/contract' {
  interface ComponentDefaults { Separator?: SeparatorOwnProps }
}

export interface SeparatorProps extends RACSeparatorProps, SeparatorOwnProps {
  /**
   * Classes added after the identity class `abmex-Separator` and the ABMEX default
   * classes (dropped by `unstyled`): a string, or a function of RAC's render state (OD-6).
   * @default 'abmex-Separator'
   */
  className?: RACSeparatorProps['className'];
  ref?: Ref<HTMLElement>;
}

export function Separator(input: SeparatorProps) {
  const { unstyled, className, ...props } = useDefaults('Separator', input);
  return (
    <RACSeparator
      data-slot="separator"
      data-orientation={props.orientation ?? 'horizontal'}
      {...props}
      className={mergeClassName(className, unstyled, 'abmex-Separator', separatorVariants())}
    />
  );
}
