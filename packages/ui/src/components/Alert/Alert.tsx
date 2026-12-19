import type { PrimitiveComponent, PrimitiveState, PropBag } from '../../primitives/foundation/contract';
import { AlertContent, AlertDescription, AlertIndicator, AlertRoot, AlertTitle } from '@heroui/react';
import { createPart, createScope, usePart } from '../../internal/part';
import type { PartOwnProps, PartProps } from '../../internal/part';

export type AlertVariant = 'default' | 'info' | 'success' | 'warning' | 'destructive';
export interface AlertOwnProps extends PartOwnProps { variant?: AlertVariant }
export type AlertProps = PartProps<'div'> & { variant?: AlertVariant };

const scope = createScope<{ unstyled: boolean }>('Alert');

const VARIANTS: Record<AlertVariant, string> = {
  default: 'border-border bg-surface text-fg',
  info: 'border-info bg-info-soft text-info-soft-fg',
  success: 'border-success bg-success-soft text-success-soft-fg',
  warning: 'border-warning bg-warning-soft text-warning-soft-fg',
  destructive: 'border-danger bg-danger-soft text-danger-soft-fg',
};
// The engine picks its default icon from this; nothing outside this file sees it.
const ENGINE_STATUS = { default: 'default', info: 'accent', success: 'success', warning: 'warning', destructive: 'danger' } as const;

const Root = (({ variant = 'default', ...input }: PropBag & { variant?: AlertVariant }) => {
  const root = usePart({ role: 'alert', ...input, 'data-variant': variant }, {
    slot: 'alert', element: 'div', engine: AlertRoot,
    className: `relative flex w-full items-start gap-3 rounded-base border p-4 ${VARIANTS[variant]}`,
  }, false, { status: ENGINE_STATUS[variant] });
  return <scope.Context value={{ unstyled: root.unstyled }}>{root.render()}</scope.Context>;
}) as unknown as PrimitiveComponent<'div', AlertOwnProps, PrimitiveState>;

const Icon = createPart(scope, 'Icon', { slot: 'alert-icon', element: 'div', engine: AlertIndicator, className: 'flex size-5 shrink-0 items-center justify-center' });
const Content = createPart(scope, 'Content', { slot: 'alert-content', element: 'div', engine: AlertContent, className: 'flex min-w-0 flex-1 flex-col gap-1' });
const Title = createPart(scope, 'Title', { slot: 'alert-title', element: 'p', engine: AlertTitle, className: 'font-medium leading-none' });
const Description = createPart(scope, 'Description', { slot: 'alert-description', element: 'div', engine: AlertDescription, className: 'text-sm' });

/** Inline message about a state of the page. Parts: Icon (status icon unless given children), Content, Title, Description. */
export const Alert = Object.assign(Root, { Icon, Content, Title, Description });
