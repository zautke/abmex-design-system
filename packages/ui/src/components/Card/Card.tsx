import type { PropBag } from '../../primitives/foundation/contract';
import { CardContent, CardDescription, CardFooter, CardHeader, CardRoot, CardTitle } from '@heroui/react';
import { createPart, createScope, usePart } from '../../internal/part';
import type { Part, PartProps } from '../../internal/part';

const scope = createScope<{ unstyled: boolean }>('Card');

export type CardProps = PartProps<'div'>;

const Root = ((input: PropBag) => {
  const root = usePart(input, {
    slot: 'card', element: 'div', engine: CardRoot,
    className: 'flex flex-col gap-4 rounded-base border border-border bg-surface p-6 text-fg shadow-surface',
  });
  return <scope.Context value={{ unstyled: root.unstyled }}>{root.render()}</scope.Context>;
}) as unknown as Part<'div'>;

const Header = createPart(scope, 'Header', { slot: 'card-header', element: 'div', engine: CardHeader, className: 'flex flex-col gap-1.5' });
const Title = createPart(scope, 'Title', { slot: 'card-title', element: 'h3', engine: CardTitle, className: 'text-lg font-semibold leading-none text-fg-strong' });
const Description = createPart(scope, 'Description', { slot: 'card-description', element: 'p', engine: CardDescription, className: 'text-sm text-fg-muted' });
const Content = createPart(scope, 'Content', { slot: 'card-content', element: 'div', engine: CardContent, className: 'flex flex-1 flex-col gap-2' });
const Footer = createPart(scope, 'Footer', { slot: 'card-footer', element: 'div', engine: CardFooter, className: 'flex flex-wrap items-center gap-4' });

/** Grouping surface. Parts: Header, Title, Description, Content, Footer. */
export const Card = Object.assign(Root, { Header, Title, Description, Content, Footer });
