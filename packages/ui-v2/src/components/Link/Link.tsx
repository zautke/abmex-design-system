// Link: an atom on RAC Link. RAC owns press, hover, focus and client routing (RouterProvider); `href` makes it an <a>, otherwise it renders a <span role="link">.
import type { Ref } from 'react';
import { Link as RACLink, type LinkProps as RACLinkProps } from 'react-aria-components/Link';
import { tv } from 'tailwind-variants';
import { atomOf, type StyleContract } from '../../contract/contract';

/** Link's look as a recipe (OD-1). */
export const linkVariants = tv({ base: "text-link underline-offset-2 cursor-pointer transition-colors duration-fast data-hovered:underline data-disabled:opacity-disabled data-disabled:cursor-default data-current:text-fg data-current:no-underline" });

export type LinkOwnProps = StyleContract;

declare module '../../contract/contract' {
  interface ComponentDefaults { Link?: LinkOwnProps }
}

export interface LinkProps extends RACLinkProps, LinkOwnProps {
  /**
   * Classes added after the identity class `abmex-Link` and the ABMEX default
   * classes (dropped by `unstyled`): a string, or a function of RAC's render state (OD-6).
   * @default 'abmex-Link'
   */
  className?: RACLinkProps['className'];
  ref?: Ref<HTMLAnchorElement>;
}

export const Link = atomOf<LinkProps, object>('Link', RACLink, (own) => linkVariants(own), []);
