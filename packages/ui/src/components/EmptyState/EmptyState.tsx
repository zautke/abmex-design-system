import type { ReactNode } from 'react';
import type { PrimitiveComponent, PrimitiveState, PropBag } from '../../primitives/foundation/contract';
import { createPart, createScope, usePart } from '../../internal/part';
import type { PartOwnProps, PartProps } from '../../internal/part';

export interface EmptyStateOwnProps extends PartOwnProps {
  icon?: ReactNode;
  title?: ReactNode;
  description?: ReactNode;
  action?: ReactNode;
  /** Custom composition from the parts; replaces the four props above. */
  children?: ReactNode;
}
export type EmptyStateProps = PartProps<'div'> & Omit<EmptyStateOwnProps, keyof PartOwnProps>;

const scope = createScope<{ unstyled: boolean }>('EmptyState');

const Icon = createPart(scope, 'Icon', { slot: 'empty-state-icon', element: 'div', className: 'flex items-center justify-center text-fg-muted' });
const Title = createPart(scope, 'Title', { slot: 'empty-state-title', element: 'h3', className: 'text-lg font-semibold text-fg-strong' });
const Description = createPart(scope, 'Description', { slot: 'empty-state-description', element: 'p', className: 'max-w-sm text-sm text-fg-muted' });
const Action = createPart(scope, 'Action', { slot: 'empty-state-action', element: 'div', className: 'mt-2 flex items-center gap-2' });

/**
 * What a region shows when it has nothing to show. Has no surface of its own:
 * put it in a Card for the boxed look. Parts: Icon, Title, Description, Action.
 */
const Root = (({ icon, title, description, action, children, ...input }: PropBag & EmptyStateOwnProps) => {
  const root = usePart(input, { slot: 'empty-state', element: 'div', className: 'flex flex-col items-center justify-center gap-2 px-6 py-12 text-center' });
  const content = children ?? (
    <>
      {icon ? <Icon aria-hidden>{icon}</Icon> : null}
      {title ? <Title>{title}</Title> : null}
      {description ? <Description>{description}</Description> : null}
      {action ? <Action>{action}</Action> : null}
    </>
  );
  return <scope.Context value={{ unstyled: root.unstyled }}>{root.render({ ...root.props, children: content })}</scope.Context>;
}) as unknown as PrimitiveComponent<'div', EmptyStateOwnProps, PrimitiveState>;

export const EmptyState = Object.assign(Root, { Icon, Title, Description, Action });
