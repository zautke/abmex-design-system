// Docgen for SearchResultCard's parts (see ./docs.ts).
import {
  SearchResultCard,
  type SearchResultCardHeaderProps,
  type SearchResultCardMarkerProps,
  type SearchResultCardTitleProps,
  type SearchResultCardScoreProps,
  type SearchResultCardSnippetProps,
  type SearchResultCardMetaProps,
  type SearchResultCardMetaItemProps,
} from '../../../components/SearchResultCard/SearchResultCard';
import type { Part } from './docs';

/** `SearchResultCard.Header`: the header line: a row holding the Marker, Title and Score. It renders only inside a SearchResultCard. */
export const SearchResultCardHeader = SearchResultCard.Header as Part<SearchResultCardHeaderProps, {
  /**
   * Classes added after the identity class `abmex-SearchResultCard-Header` and the ABMEX default
   * classes (dropped by `unstyled`).
   * @default 'abmex-SearchResultCard-Header'
   */
  className?: SearchResultCardHeaderProps['className'];
}>;
/** `SearchResultCard.Marker`: a decorative dot (the ABMEX StatusDot, always `aria-hidden`); colour it with `tone`, a `bg-*` class or `style.backgroundColor`. It renders only inside a SearchResultCard. */
export const SearchResultCardMarker = SearchResultCard.Marker as Part<SearchResultCardMarkerProps, {
  /**
   * Classes added after the identity class `abmex-SearchResultCard-Marker` and the ABMEX default
   * classes (dropped by `unstyled`).
   * @default 'abmex-SearchResultCard-Marker'
   */
  className?: SearchResultCardMarkerProps['className'];
}>;
/** `SearchResultCard.Title`: the result title; one truncated line in compact, wrapping in verbose. It renders only inside a SearchResultCard. */
export const SearchResultCardTitle = SearchResultCard.Title as Part<SearchResultCardTitleProps, {
  /**
   * Classes added after the identity class `abmex-SearchResultCard-Title` and the ABMEX default
   * classes (dropped by `unstyled`).
   * @default 'abmex-SearchResultCard-Title'
   */
  className?: SearchResultCardTitleProps['className'];
}>;
/** `SearchResultCard.Score`: the score text; `explanation` is its hover title and what assistive technology reads instead. It renders only inside a SearchResultCard. */
export const SearchResultCardScore = SearchResultCard.Score as Part<SearchResultCardScoreProps, {
  /**
   * Classes added after the identity class `abmex-SearchResultCard-Score` and the ABMEX default
   * classes (dropped by `unstyled`).
   * @default 'abmex-SearchResultCard-Score'
   */
  className?: SearchResultCardScoreProps['className'];
}>;
/** `SearchResultCard.Snippet`: the excerpt paragraph, for example a `HighlightedText`; clamped to two lines in compact, unclamped in verbose. It renders only inside a SearchResultCard. */
export const SearchResultCardSnippet = SearchResultCard.Snippet as Part<SearchResultCardSnippetProps, {
  /**
   * Classes added after the identity class `abmex-SearchResultCard-Snippet` and the ABMEX default
   * classes (dropped by `unstyled`).
   * @default 'abmex-SearchResultCard-Snippet'
   */
  className?: SearchResultCardSnippetProps['className'];
}>;
/** `SearchResultCard.Meta`: a definition list (`<dl>`) of `MetaItem`s. It renders only inside a SearchResultCard. */
export const SearchResultCardMeta = SearchResultCard.Meta as Part<SearchResultCardMetaProps, {
  /**
   * Classes added after the identity class `abmex-SearchResultCard-Meta` and the ABMEX default
   * classes (dropped by `unstyled`).
   * @default 'abmex-SearchResultCard-Meta'
   */
  className?: SearchResultCardMetaProps['className'];
}>;
/** `SearchResultCard.MetaItem`: one term (`<dt>`, the `term` prop) and its description (`<dd>`, the children). It renders only inside a SearchResultCard. */
export const SearchResultCardMetaItem = SearchResultCard.MetaItem as Part<SearchResultCardMetaItemProps, {
  /**
   * Classes added after the identity class `abmex-SearchResultCard-MetaItem` and the ABMEX default
   * classes (dropped by `unstyled`).
   * @default 'abmex-SearchResultCard-MetaItem'
   */
  className?: SearchResultCardMetaItemProps['className'];
}>;
