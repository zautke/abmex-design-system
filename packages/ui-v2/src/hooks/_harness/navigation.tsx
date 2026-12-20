// React Aria's hooks examples for Link, Breadcrumbs, Separator and Toolbar,
// styled with ABMEX tokens (story support, not exported).
import { Children, cloneElement, isValidElement, useRef, type ReactNode } from 'react';
import { mergeProps } from 'react-aria/mergeProps';
import {
  useBreadcrumbItem,
  useBreadcrumbs,
  type AriaBreadcrumbItemProps,
  type AriaBreadcrumbsProps,
} from 'react-aria/useBreadcrumbs';
import { useFocusRing } from 'react-aria/useFocusRing';
import { useHover } from 'react-aria/useHover';
import { useLink, type AriaLinkOptions } from 'react-aria/useLink';
import { useSeparator, type SeparatorProps } from 'react-aria/useSeparator';
import { useToolbar, type AriaToolbarProps } from 'react-aria/useToolbar';
import { Button } from './button';
import { look, useMark } from './shared';

const linkLook = `rounded-base text-link underline-offset-2 data-hovered:underline data-disabled:opacity-disabled data-disabled:no-underline ${look.focusRing} ${look.mark}`;

export interface LinkProps extends AriaLinkOptions {
  children?: ReactNode;
}

export function Link(props: LinkProps) {
  const ref = useRef<HTMLAnchorElement>(null);
  const { linkProps, isPressed } = useLink(props, ref);
  const { hoverProps, isHovered } = useHover(props);
  const { focusProps, isFocusVisible } = useFocusRing();
  return (
    <a
      {...mergeProps(linkProps, hoverProps, focusProps)}
      {...useMark('useLink')}
      ref={ref}
      href={props.href}
      target={props.target}
      className={linkLook}
      data-hovered={isHovered || undefined}
      data-pressed={isPressed || undefined}
      data-focus-visible={isFocusVisible || undefined}
      data-disabled={props.isDisabled || undefined}>
      {props.children}
    </a>
  );
}

export interface BreadcrumbsProps extends AriaBreadcrumbsProps {
  children?: ReactNode;
}

export function Breadcrumbs(props: BreadcrumbsProps) {
  const { navProps } = useBreadcrumbs(props);
  const count = Children.count(props.children);
  return (
    <nav {...navProps} {...useMark('useBreadcrumbs')} className={`rounded-base ${look.mark}`}>
      <ol className="m-0 flex list-none items-center gap-1 p-0 text-sm">
        {/* The last item is the current page. */}
        {Children.map(props.children, (child, i) =>
          isValidElement<AriaBreadcrumbItemProps>(child) ? cloneElement(child, { isCurrent: i === count - 1 }) : child,
        )}
      </ol>
    </nav>
  );
}

export function BreadcrumbItem(props: AriaBreadcrumbItemProps) {
  const ref = useRef<HTMLAnchorElement>(null);
  const { itemProps } = useBreadcrumbItem({ ...props, elementType: 'a' }, ref);
  const { focusProps, isFocusVisible } = useFocusRing();
  return (
    <li className="flex items-center gap-1">
      <a
        {...mergeProps(itemProps, focusProps)}
        {...useMark('useBreadcrumbItem')}
        ref={ref}
        href={props.isCurrent ? undefined : props.href}
        className={`${linkLook} data-current:font-medium data-current:text-fg data-current:no-underline`}
        data-current={props.isCurrent || undefined}
        data-focus-visible={isFocusVisible || undefined}
        data-disabled={props.isDisabled || undefined}>
        {props.children}
      </a>
      {!props.isCurrent && <span aria-hidden="true" className="text-fg-muted">/</span>}
    </li>
  );
}

/** The Breadcrumbs example: three levels, the last one current. */
export function BreadcrumbsExample(props: BreadcrumbsProps) {
  return (
    <Breadcrumbs {...props}>
      <BreadcrumbItem href="#home">Home</BreadcrumbItem>
      <BreadcrumbItem href="#trendy">Trendy</BreadcrumbItem>
      <BreadcrumbItem href="#march">March 2022 assets</BreadcrumbItem>
    </Breadcrumbs>
  );
}

export function Separator(props: SeparatorProps) {
  const { separatorProps } = useSeparator(props);
  return (
    <div
      {...separatorProps}
      {...useMark('useSeparator')}
      className={`shrink-0 bg-border data-[orientation=horizontal]:h-px data-[orientation=horizontal]:w-full data-[orientation=vertical]:w-px data-[orientation=vertical]:self-stretch ${look.mark}`}
      data-orientation={props.orientation ?? 'horizontal'}
    />
  );
}

export interface ToolbarProps extends AriaToolbarProps {
  children?: ReactNode;
}

export function Toolbar(props: ToolbarProps) {
  const ref = useRef<HTMLDivElement>(null);
  const { toolbarProps } = useToolbar(props, ref);
  return (
    <div
      {...toolbarProps}
      {...useMark('useToolbar')}
      ref={ref}
      className={`flex gap-2 rounded-base data-[orientation=vertical]:flex-col ${look.mark}`}
      data-orientation={props.orientation ?? 'horizontal'}>
      {props.children}
    </div>
  );
}

/** The Toolbar example: two button groups split by a separator. */
export function ToolbarExample(props: ToolbarProps) {
  const orientation = props.orientation ?? 'horizontal';
  return (
    <Toolbar aria-label="Text formatting" {...props}>
      <Button>Bold</Button>
      <Button>Italic</Button>
      <Separator orientation={orientation === 'horizontal' ? 'vertical' : 'horizontal'} />
      <Button>Copy</Button>
      <Button>Paste</Button>
    </Toolbar>
  );
}

/** The Separator example: a separator between two blocks of text. */
export function SeparatorExample(props: SeparatorProps) {
  const vertical = props.orientation === 'vertical';
  return (
    <div className={`flex w-64 gap-3 text-sm ${vertical ? 'h-12 flex-row' : 'flex-col'}`}>
      <span>Content above</span>
      <Separator {...props} />
      <span>Content below</span>
    </div>
  );
}
