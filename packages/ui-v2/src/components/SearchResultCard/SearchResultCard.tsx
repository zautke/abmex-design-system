// SearchResultCard: a compound with no RAC counterpart, one search result laid
// out as a card. It has no behaviour and no interactive content, so it can be
// the content of a ListBox.Item option (an option may not hold a control); the
// option owns focus and selection, and passes its focus in as `highlighted`.
// `density` is set once on the root and reaches every part through context
// (CF-09): compact is one header line and a snippet clamped to two lines;
// verbose is boxed, with the snippet unclamped. Parts by dot notation: Header,
// Marker (a decorative dot on StatusDot that the consumer colours), Title,
// Score, Snippet, Meta (a <dl>) and MetaItem (a term and its description).
import { useMemo, type HTMLAttributes, type ReactNode, type Ref } from 'react';
import { tv } from 'tailwind-variants';
import { cn, createCompoundContext, useDefaults, type StyleContract } from '../../contract/contract';
import { StatusDot, type StatusDotProps } from '../StatusDot/StatusDot';
import { VisuallyHidden } from '../VisuallyHidden';

/** SearchResultCard's look as a recipe, one function per part (OD-1); `density` is a root variant. */
export const searchResultCardVariants = tv({
  slots: {
    root: 'block w-full min-w-0 text-start text-fg transition-colors duration-fast hover:bg-surface-2 data-highlighted:bg-surface-2',
    header: 'flex min-w-0 items-center gap-2',
    marker: '',
    title: 'min-w-0 flex-1 font-semibold text-fg',
    score: 'shrink-0 text-2xs text-fg-muted tabular-nums',
    snippet: 'm-0 min-w-0 wrap-anywhere',
    meta: 'm-0 mt-2 grid grid-cols-2 gap-x-3 gap-y-1 border-t border-border pt-2',
    metaItem: 'flex min-w-0 flex-col',
    metaTerm: 'text-2xs text-fg-muted',
    metaDescription: 'm-0 min-w-0 wrap-anywhere font-mono text-2xs text-fg-muted tabular-nums',
  },
  variants: {
    density: {
      compact: { root: 'border-b border-border px-2 py-1', title: 'truncate text-xs', snippet: 'mt-0.5 line-clamp-2 text-xs text-fg-muted' },
      verbose: { root: 'mb-2 rounded-base border border-border bg-surface px-3 py-2', title: 'text-sm', snippet: 'mt-2 text-sm text-fg' },
    },
  },
  defaultVariants: { density: 'compact' },
});

export type SearchResultCardDensity = 'compact' | 'verbose';

export interface SearchResultCardOwnProps extends StyleContract {
  /** Compact: one header line and a two-line snippet. Verbose: boxed, snippet unclamped. @default 'compact' */
  density?: SearchResultCardDensity;
}

declare module '../../contract/contract' {
  interface ComponentDefaults { SearchResultCard?: SearchResultCardOwnProps }
}

export interface SearchResultCardProps extends HTMLAttributes<HTMLDivElement>, SearchResultCardOwnProps {
  /**
   * Classes added after the identity class `abmex-SearchResultCard` and the ABMEX default
   * classes (dropped by `unstyled`).
   * @default 'abmex-SearchResultCard'
   */
  className?: string;
  /** The card is the focused or active result (pass a ListBox.Item's `isFocused`); mirrored to `data-highlighted`. @default false */
  highlighted?: boolean;
  ref?: Ref<HTMLDivElement>;
}

interface PartProps<E extends HTMLElement> extends HTMLAttributes<E> {
  /** Classes added after the part's identity class and its ABMEX default classes (dropped by `unstyled`). */
  className?: string;
  ref?: Ref<E>;
}
export type SearchResultCardHeaderProps = PartProps<HTMLDivElement>;
export type SearchResultCardTitleProps = PartProps<HTMLSpanElement>;
export type SearchResultCardSnippetProps = PartProps<HTMLParagraphElement>;
export type SearchResultCardMetaProps = PartProps<HTMLDListElement>;
/** A decorative dot (always `aria-hidden`); colour it with `tone`, a `bg-*` class or `style.backgroundColor`. */
export type SearchResultCardMarkerProps = Omit<StatusDotProps, 'label' | 'pulse' | 'unstyled'>;
export interface SearchResultCardScoreProps extends PartProps<HTMLSpanElement> {
  /** What the score means, with its value ("Cosine similarity 0.812"): the hover title, and what assistive technology reads in place of the short text. */
  explanation?: string;
}
export interface SearchResultCardMetaItemProps extends Omit<PartProps<HTMLDivElement>, 'children'> {
  /** The term (`<dt>`). */
  term: ReactNode;
  /** The description (`<dd>`). */
  children?: ReactNode;
}

interface Scope extends StyleContract {
  density: SearchResultCardDensity;
}
const [ScopeContext, usePart] = createCompoundContext<Scope>('SearchResultCard');

/** One part's class list: identity, then the density's defaults unless unstyled, then the consumer's. */
function useClass(part: string, slot: keyof ReturnType<typeof searchResultCardVariants>, className: string | undefined) {
  const { unstyled, density } = usePart(part);
  return cn(`abmex-SearchResultCard-${part}`, !unstyled && searchResultCardVariants({ density })[slot](), className);
}

function Root(input: SearchResultCardProps) {
  const { density = 'compact', highlighted, unstyled, className, ...props } = useDefaults('SearchResultCard', input);
  const scope = useMemo(() => ({ density, unstyled }), [density, unstyled]);
  return (
    <ScopeContext value={scope}>
      <div
        data-slot="search-result-card"
        data-density={density}
        data-highlighted={highlighted || undefined}
        {...props}
        className={cn('abmex-SearchResultCard', !unstyled && searchResultCardVariants({ density }).root(), className)}
      />
    </ScopeContext>
  );
}

function Header({ className, ...props }: SearchResultCardHeaderProps) {
  return <div data-slot="search-result-card-header" {...props} className={useClass('Header', 'header', className)} />;
}

function Marker({ className, ...props }: SearchResultCardMarkerProps) {
  const { unstyled } = usePart('Marker');
  return <StatusDot {...props} unstyled={unstyled} data-slot="search-result-card-marker" className={cn('abmex-SearchResultCard-Marker', className)} />;
}

function Title({ className, ...props }: SearchResultCardTitleProps) {
  return <span data-slot="search-result-card-title" {...props} className={useClass('Title', 'title', className)} />;
}

function Score({ className, explanation, children, ...props }: SearchResultCardScoreProps) {
  const classes = useClass('Score', 'score', className);
  return (
    <span data-slot="search-result-card-score" title={explanation} {...props} className={classes}>
      {explanation ? (
        <>
          <span aria-hidden>{children}</span>
          {/* VisuallyHidden hides with inline styles: no consumer stylesheet is needed (a Tailwind
              `sr-only` class is not compiled in consumers that do not scan ui-v2). */}
          <VisuallyHidden>{explanation}</VisuallyHidden>
        </>
      ) : (
        children
      )}
    </span>
  );
}

function Snippet({ className, ...props }: SearchResultCardSnippetProps) {
  return <p data-slot="search-result-card-snippet" {...props} className={useClass('Snippet', 'snippet', className)} />;
}

function Meta({ className, ...props }: SearchResultCardMetaProps) {
  return <dl data-slot="search-result-card-meta" {...props} className={useClass('Meta', 'meta', className)} />;
}

function MetaItem({ className, term, children, ...props }: SearchResultCardMetaItemProps) {
  const { unstyled, density } = usePart('MetaItem');
  const styles = searchResultCardVariants({ density });
  return (
    <div data-slot="search-result-card-meta-item" {...props} className={cn('abmex-SearchResultCard-MetaItem', !unstyled && styles.metaItem(), className)}>
      <dt data-slot="search-result-card-meta-term" className={cn('abmex-SearchResultCard-MetaTerm', !unstyled && styles.metaTerm())}>{term}</dt>
      <dd data-slot="search-result-card-meta-description" className={cn('abmex-SearchResultCard-MetaDescription', !unstyled && styles.metaDescription())}>{children}</dd>
    </div>
  );
}

Header.displayName = 'SearchResultCard.Header';
Marker.displayName = 'SearchResultCard.Marker';
Title.displayName = 'SearchResultCard.Title';
Score.displayName = 'SearchResultCard.Score';
Snippet.displayName = 'SearchResultCard.Snippet';
Meta.displayName = 'SearchResultCard.Meta';
MetaItem.displayName = 'SearchResultCard.MetaItem';

/** `SearchResultCard` (root) with `.Header`, `.Marker`, `.Title`, `.Score`, `.Snippet`, `.Meta` and `.MetaItem`. */
export const SearchResultCard = Object.assign(Root, { Header, Marker, Title, Score, Snippet, Meta, MetaItem });
