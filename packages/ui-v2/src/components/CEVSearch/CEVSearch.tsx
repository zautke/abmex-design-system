// CEVSearch: a compound over SearchComboBox for search-as-you-type against any
// backend. The caller injects a client (`{ search(request, { signal }) }`); the
// component never fetches by itself and knows no endpoint. It renders a mode
// switch, the field, recent queries, a notice when the answer was degraded, a
// live summary, an error with Retry, and the hits as SearchResultCards in the
// SearchComboBox list, optionally under group headings. Controls (Show more, Retry,
// what to try on an empty answer) sit beside the list: an option may not hold one. `presentation` picks the shell: `inline` renders the
// body in the flow (a sidebar), `modal` renders the same body in a Modal with a
// Dialog. State and requests come from `useCEVSearch`.
//
// From claude-export-viewer's SearchModal and chatgpt-index's SearchBox; the
// `CEV` prefix names the donor (owner ruling 2026-12-21).
import { useCallback, useMemo, useRef, useState, type ReactNode, type Ref } from 'react';
import { tv } from 'tailwind-variants';
import { cn, useDefaults, type StyleContract } from '../../contract/contract';
import { useCEVSearch, type CEVSearchClient, type CEVSearchHit, type CEVSearchMode, type CEVSearchResponse, type CEVSearchState, type UseCEVSearchOptions } from '../../hooks/useCEVSearch';
import { Button } from '../Button/Button';
import { Collection } from '../Collection';
import { Dialog } from '../Dialog/Dialog';
import { XGlyph } from '../Glyph/Glyph';
import { Header } from '../Header/Header';
import { HighlightedText } from '../HighlightedText/HighlightedText';
import { InlineAlert } from '../InlineAlert/InlineAlert';
import { ListBox } from '../ListBox/ListBox';
import { Modal } from '../Modal/Modal';
import { ProgressBar } from '../ProgressBar/ProgressBar';
import { RemoveButton } from '../RemoveButton/RemoveButton';
import { SearchComboBox } from '../SearchComboBox/SearchComboBox';
import { SearchField } from '../SearchField/SearchField';
import { SearchResultCard, type SearchResultCardDensity } from '../SearchResultCard/SearchResultCard';
import { TagGroup } from '../TagGroup/TagGroup';
import { Text } from '../Text/Text';
import { ToggleButton } from '../ToggleButton/ToggleButton';
import { ToggleButtonGroup } from '../ToggleButtonGroup/ToggleButtonGroup';
import { Tooltip, TooltipTrigger } from '../Tooltip/Tooltip';
import { VisuallyHidden } from '../VisuallyHidden';

/** CEVSearch's look as a recipe, one function per part (OD-1). */
export const cevSearchVariants = tv({
  slots: {
    root: 'flex min-h-0 flex-col gap-2',
    modes: 'self-start',
    mode: '',
    hint: '',
    combo: 'min-h-0 flex-1',
    field: '',
    inputRow: 'relative',
    input: 'pe-8',
    clear: 'absolute end-1 top-1/2 size-6 -translate-y-1/2 p-0 text-fg-muted hover:text-fg',
    toolbar: 'flex flex-wrap items-center gap-2',
    filters: '',
    recent: 'flex flex-wrap items-center gap-1 text-xs text-fg-muted',
    recentItem: '',
    notice: '',
    status: '',
    busy: 'w-full',
    error: '',
    sources: '',
    // The delay keeps a fast answer from flickering.
    list: 'gap-0 p-0 transition-opacity duration-fast data-stale:opacity-60 data-stale:delay-200',
    group: 'gap-0',
    groupHeader: 'flex items-baseline gap-2 px-2 pt-2 pb-1 text-xs font-semibold text-fg',
    groupCount: 'shrink-0 font-normal text-fg-muted tabular-nums',
    // A hit is a card, not a one-line option: the card owns the padding and the highlight.
    item: 'block min-h-0 p-0 outline-none',
    // surface-3, one step above surface-2: in a Modal the hits sit on the overlay colour, which a theme
    // may set equal to surface-2 (the cev theme does), and the highlight must stay visible there.
    card: 'hover:bg-surface-3 data-highlighted:bg-surface-3',
    empty: 'px-2 py-3 text-sm text-fg-muted',
    emptyActions: 'flex flex-wrap items-center gap-1',
    more: 'shrink-0 self-center',
    dialog: 'max-h-[70vh] min-h-0 p-3',
    close: 'self-end',
  },
});
const styles = cevSearchVariants();
type CEVSearchSlot = keyof typeof styles;

/** One entry of the mode switch. An application mode with no backend counterpart maps to a `clientMode`. */
export interface CEVSearchModeOption {
  /** The value `mode`, `defaultMode` and `onModeChange` use. */
  id: string;
  label: ReactNode;
  /** Shown in a tooltip. */
  hint?: string;
  /** What is sent to the client for this entry. */
  clientMode: CEVSearchMode;
}

/** The default mode switch: hybrid, full-text, semantic. */
export const CEV_SEARCH_MODES: CEVSearchModeOption[] = [
  { id: 'hybrid', label: 'Hybrid', hint: 'Keywords and meaning, fused by rank', clientMode: 'hybrid' },
  { id: 'fulltext', label: 'Full-text', hint: 'Exact keywords', clientMode: 'fulltext' },
  { id: 'semantic', label: 'Semantic', hint: 'Meaning (vector similarity)', clientMode: 'semantic' },
];

/** Every text the component shows by itself. */
export interface CEVSearchLabels {
  /** Accessible name of the field, and of the dialog in the modal presentation. */
  field: string;
  placeholder: string;
  modes: string;
  results: string;
  recent: string;
  searching: string;
  failed: string;
  retry: string;
  /** Accessible name of the close button in the modal presentation. */
  close: string;
  /** Accessible name of the field's clear button. */
  clear: string;
  /** Accessible name of the tags of `activeFilters`. */
  filters: string;
  /** Accessible name of the button that removes one active filter. */
  removeFilter: (label: string) => string;
  clearFilters: ReactNode;
  showMore: ReactNode;
  /** An action on an empty answer: the same query in another mode. */
  tryMode: (mode: CEVSearchModeOption) => ReactNode;
  /** The number of hits beside a group's heading. */
  groupCount: (count: number) => ReactNode;
  /** One source of a merged client failed while others answered: the line shown for it. */
  sourceFailed: (source: string, message: string) => ReactNode;
  empty: (query: string) => ReactNode;
  /** The live summary under the field once a query answered. */
  summary: (response: CEVSearchResponse, options: { limit: number; hasMore: boolean }) => ReactNode;
}

const DEFAULT_LABELS: CEVSearchLabels = {
  field: 'Search',
  placeholder: 'Search…',
  modes: 'Search mode',
  results: 'Search results',
  recent: 'Recent',
  searching: 'Searching…',
  failed: 'Search failed',
  retry: 'Retry',
  close: 'Close search',
  clear: 'Clear search',
  filters: 'Active filters',
  removeFilter: (label) => `Remove filter ${label}`,
  clearFilters: 'Clear filters',
  showMore: 'Show more',
  tryMode: (mode) => <>Search in {mode.label}</>,
  groupCount: (count) => count,
  sourceFailed: (source, message) => `${source}: ${message}`,
  empty: (query) => `No matches for “${query}”.`,
  // The timing differs on every answer: shown, not read aloud.
  summary: (response, { hasMore }) => (
    <>
      {`${hasMore ? 'top ' : ''}${response.hits.length} ${response.hits.length === 1 ? 'hit' : 'hits'} · ${response.mode}`}
      <span aria-hidden="true">{` · ${Math.round(response.tookMs)} ms`}</span>
    </>
  ),
};

/** Where a picked hit stood, for the application's own relevance log. */
export interface CEVSearchActionInfo {
  /** Rank in the response, from 1; not the row on screen when hits are grouped. */
  position: number;
  /** The query the hits answered. */
  query: string;
  /** The mode that was served. */
  mode: CEVSearchMode;
}

/** A filter in effect, shown as a removable tag. */
export interface CEVSearchFilterTag {
  id: string;
  label: string;
}

export interface CEVSearchOwnProps extends StyleContract {
  /** `inline` renders in the flow; `modal` renders the same body in a Modal. @default 'inline' */
  presentation?: 'inline' | 'modal';
  /** Density of the default result card. @default 'compact' */
  density?: SearchResultCardDensity;
}

declare module '../../contract/contract' {
  interface ComponentDefaults { CEVSearch?: Pick<CEVSearchOwnProps, 'unstyled' | 'density'> }
}

export interface CEVSearchProps<F = Record<string, unknown>, H extends CEVSearchHit = CEVSearchHit>
  extends CEVSearchOwnProps,
    Pick<UseCEVSearchOptions<F, H>, 'limit' | 'maxLimit' | 'filters' | 'debounce' | 'enabled' | 'inputValue' | 'defaultInputValue' | 'onInputChange' | 'onQueryChange' | 'onSettled'> {
  /**
   * Classes added after the identity class `abmex-CEVSearch` and the ABMEX default
   * classes (dropped by `unstyled`).
   * @default 'abmex-CEVSearch'
   */
  className?: string;
  ref?: Ref<HTMLDivElement>;
  /** Where queries go. Omit it to drive the component with `data`, `state` and `error`. */
  client?: CEVSearchClient<F, H>;
  /** Without a `client`: the response to show. */
  data?: CEVSearchResponse<H>;
  /** Without a `client`: the request state. @default 'done' when `data` is set, else 'idle' */
  state?: CEVSearchState;
  /** Without a `client`: the failure to show in the `error` state. */
  error?: unknown;
  /** Without a `client`: what Retry does. */
  onRetry?: () => void;
  /** The mode switch. One entry hides the switch. @default CEV_SEARCH_MODES */
  modes?: CEVSearchModeOption[];
  /** The selected mode id (controlled). */
  mode?: string;
  /** The selected mode id at first render (uncontrolled). @default the first entry of `modes` */
  defaultMode?: string;
  onModeChange?: (id: string) => void;
  /** Modal presentation: whether the dialog is open (controlled). */
  isOpen?: boolean;
  /** Modal presentation: whether the dialog is open at first render. @default false */
  defaultOpen?: boolean;
  onOpenChange?: (isOpen: boolean) => void;
  /** A hit was picked, by click or by Enter on the highlighted hit. */
  onAction?: (hit: H, info: CEVSearchActionInfo) => void;
  /** Makes a hit a link, so it opens in a new tab with the usual keys. `onAction` still runs: do not navigate there as well. A client-side router needs React Aria's `RouterProvider`. */
  getHref?: (hit: H) => string | undefined;
  /** Lists the hits under headings, for example one per conversation: groups in the order of their best hit. */
  groupBy?: (hit: H) => { id: string; title: string };
  /** The application's own controls, between the field and the list: filters, sort, density. */
  toolbar?: ReactNode;
  /** The filters in effect, as tags; the values themselves go in `filters`. */
  activeFilters?: CEVSearchFilterTag[];
  /** A tag was removed. Without it the tags cannot be removed. */
  onRemoveFilter?: (id: string) => void;
  /** Clears every filter; offered when an answer is empty. Pass it only while a filter is in effect. */
  onClearFilters?: () => void;
  /** Enter with no hit highlighted: the trimmed field value. */
  onSubmit?: (query: string) => void;
  /** Recent queries, shown while the field is empty. */
  recent?: string[];
  /** A recent query was picked. Without it, picking one fills the field. */
  onRecentSelect?: (query: string) => void;
  /** The content of one result. Put the title in `<Text slot="label">` and the rest in `<Text slot="description">`, or a screen reader reads the whole content as the option's name. @default a SearchResultCard with the title, the score and the snippet */
  renderHit?: (hit: H, state: { density: SearchResultCardDensity; highlighted: boolean; grouped: boolean }) => ReactNode;
  /** The score text of the default card and the sentence that explains it, for example `formatScore` from `@abmex/search`. Without it the default card shows no score. */
  formatScore?: (hit: H) => { text: string; explanation: string };
  /** Texts, merged over the English defaults. */
  labels?: Partial<CEVSearchLabels>;
  /** Classes for the parts the component renders by itself (OD-2). */
  slotProps?: Partial<Record<Exclude<CEVSearchSlot, 'root'>, { className?: string }>>;
}

const NO_HITS: never[] = [];

function message(error: unknown): string {
  return error instanceof Error ? error.message : typeof error === 'string' ? error : '';
}

interface HitGroup<H> {
  id: string;
  title: string;
  hits: H[];
}

/** Groups in the order of their first (best) hit. */
function groupHits<H>(hits: H[], groupBy: (hit: H) => { id: string; title: string }): HitGroup<H>[] {
  const groups = new Map<string, HitGroup<H>>();
  for (const hit of hits) {
    const { id, title } = groupBy(hit);
    const group = groups.get(id);
    if (group) group.hits.push(hit);
    else groups.set(id, { id, title, hits: [hit] });
  }
  return [...groups.values()];
}

const OPEN = '<mark>';
const CLOSE = '</mark>';
/** A compact card shows two lines. A text is cut to about EXCERPT; a match past the first line's worth (VISIBLE) starts it LEAD before the match. */
const EXCERPT = 280;
const VISIBLE = 60;
const LEAD = 30;

const isLowSurrogate = (text: string, at: number) => /[\uDC00-\uDFFF]/.test(text.charAt(at));

function excerpt(text: string): string {
  const match = text.indexOf(OPEN);
  let start = match > VISIBLE ? match - LEAD : 0;
  if (start === 0 && text.length <= EXCERPT) return text;
  if (start > 0) {
    const word = text.indexOf(' ', start);
    if (word >= 0 && word < match) start = word + 1;
  }
  // Not between the two halves of a surrogate pair (an emoji).
  if (isLowSurrogate(text, start)) start -= 1;
  let end = start + EXCERPT;
  if (isLowSurrogate(text, end)) end += 1;
  // Never cut inside a match or a delimiter.
  const open = text.lastIndexOf(OPEN, end - 1);
  const close = text.lastIndexOf(CLOSE, end - 1);
  if (open > close) {
    const stop = text.indexOf(CLOSE, open);
    if (stop >= 0) end = stop + CLOSE.length;
  } else if (close >= 0) end = Math.max(end, close + CLOSE.length);
  return `${start > 0 ? '…' : ''}${text.slice(start, end)}${end < text.length ? '…' : ''}`;
}

export function CEVSearch<F = Record<string, unknown>, H extends CEVSearchHit = CEVSearchHit>(input: CEVSearchProps<F, H>) {
  const {
    presentation = 'inline', density = 'compact', unstyled, className, ref,
    client, data: dataProp, state: stateProp, error: errorProp, onRetry,
    modes = CEV_SEARCH_MODES, mode: modeProp, defaultMode, onModeChange,
    isOpen: openProp, defaultOpen = false, onOpenChange,
    limit = 20, maxLimit, filters, debounce, enabled = true, inputValue, defaultInputValue, onInputChange, onQueryChange, onSettled,
    onAction, onSubmit, recent, onRecentSelect, renderHit, formatScore, slotProps,
    getHref, groupBy, toolbar, activeFilters, onRemoveFilter, onClearFilters,
  } = useDefaults('CEVSearch', input as unknown as CEVSearchProps) as unknown as CEVSearchProps<F, H>;
  const labels = { ...DEFAULT_LABELS, ...input.labels };

  const [ownMode, setOwnMode] = useState(defaultMode ?? modes[0]?.id ?? 'hybrid');
  const modeId = modeProp ?? ownMode;
  const clientMode = modes.find((option) => option.id === modeId)?.clientMode ?? 'hybrid';

  const [ownOpen, setOwnOpen] = useState(defaultOpen);
  const open = presentation === 'inline' || (openProp ?? ownOpen);
  const setOpen = (next: boolean) => {
    setOwnOpen(next);
    onOpenChange?.(next);
  };

  const search = useCEVSearch<F, H>({
    client, mode: clientMode, limit, maxLimit, filters, debounce, enabled: enabled && open,
    inputValue, defaultInputValue, onInputChange, onQueryChange, onSettled,
  });
  const typed = search.inputValue.trim() !== '';
  // Without a client the caller owns the request; the hook still owns the input.
  const state: CEVSearchState = client ? search.state : !typed ? 'idle' : (stateProp ?? (dataProp ? 'done' : 'idle'));
  const data = client ? search.data : state === 'idle' || state === 'error' ? undefined : dataProp;
  const error = client ? search.error : errorProp;
  const retry = client ? search.retry : onRetry;
  const busy = state === 'pending' || state === 'loading';
  const hits = data?.hits ?? (NO_HITS as H[]);
  const hasMore = search.canLoadMore || (data?.hasMore ?? (hits.length > 0 && hits.length % limit === 0));
  const groups = useMemo(() => (groupBy ? groupHits(hits, groupBy) : null), [hits, groupBy]);
  // Controls beside the list leave the page when they are used: the caret goes back to the field, not to <body>.
  const inputRef = useRef<HTMLInputElement>(null);
  const fromField = (act: () => void) => () => {
    inputRef.current?.focus();
    act();
  };
  // Show more goes away after the last page or a failure: same rule, when it held the focus.
  const moreRef = useCallback((button: HTMLButtonElement | null) => () => {
    if (button && button === document.activeElement) inputRef.current?.focus();
  }, []);
  const pickMode = (id: string) => {
    setOwnMode(id);
    onModeChange?.(id);
  };
  const retryButton = retry ? <Button unstyled={unstyled} variant="outline" size="sm" className={unstyled ? undefined : 'border-current'} onPress={fromField(retry)}>{labels.retry}</Button> : undefined;
  const failedSources = Object.entries(data?.sources ?? {}).flatMap(([source, result]) => (result.error !== undefined ? [[source, result.error] as const] : []));

  const slot = (name: Exclude<CEVSearchSlot, 'root'>, identity: string) => cn(`abmex-CEVSearch-${identity}`, !unstyled && styles[name](), slotProps?.[name]?.className);
  const part = (name: string) => ({ 'data-slot': `cev-search-${name}` });

  const isGroup = (entry: H | HitGroup<H>): entry is HitGroup<H> => groups !== null;
  const otherModes = modes.filter((option) => option.id !== modeId && option.clientMode !== clientMode);
  const option = (hit: H, heading?: string) => {
    const href = getHref?.(hit);
    const grouped = heading !== undefined;
    return (
      <ListBox.Item id={hit.id} textValue={hit.title} className={slot('item', 'Item')} {...(href === undefined ? {} : { href })}>
        {({ isFocused }) =>
          renderHit ? (
            renderHit(hit, { density, highlighted: isFocused, grouped })
          ) : (
            <DefaultHit hit={hit} density={density} highlighted={isFocused} unstyled={unstyled} formatScore={formatScore} className={slot('card', 'Card')} titled={heading !== hit.title} />
          )
        }
      </ListBox.Item>
    );
  };

  const body = (
    <div ref={ref} data-slot="cev-search" data-presentation={presentation} data-state={state} className={cn('abmex-CEVSearch', !unstyled && styles.root(), className)}>
      {modes.length > 1 ? (
        <ToggleButtonGroup
          {...part('modes')}
          unstyled={unstyled}
          className={slot('modes', 'Modes')}
          aria-label={labels.modes}
          selectionMode="single"
          disallowEmptySelection
          selectedKeys={[modeId]}
          onSelectionChange={(keys) => {
            const next = [...keys][0];
            if (typeof next !== 'string' || next === modeId) return;
            pickMode(next);
          }}
        >
          {modes.map((option) =>
            option.hint ? (
              <TooltipTrigger key={option.id} delay={400}>
                <ToggleButton unstyled={unstyled} id={option.id} className={slot('mode', 'Mode')}>{option.label}</ToggleButton>
                <Tooltip unstyled={unstyled} className={slot('hint', 'Hint')}>{option.hint}</Tooltip>
              </TooltipTrigger>
            ) : (
              <ToggleButton key={option.id} unstyled={unstyled} id={option.id} className={slot('mode', 'Mode')}>{option.label}</ToggleButton>
            ),
          )}
        </ToggleButtonGroup>
      ) : null}

      <SearchComboBox unstyled={unstyled} className={slot('combo', 'Combo')} inputValue={search.inputValue} onInputChange={search.setInputValue} loading={busy}>
        <SearchComboBox.Field
          className={slot('field', 'Field')}
          aria-label={labels.field}
          autoFocus={presentation === 'modal'}
          onSubmit={(value) => {
            search.flush(value);
            onSubmit?.(value.trim());
          }}
        >
          <div className={slot('inputRow', 'InputRow')}>
            <SearchField.Input ref={inputRef} className={slot('input', 'Input')} placeholder={labels.placeholder} {...search.compositionProps} />
            {search.inputValue ? (
              <SearchField.Button {...part('clear')} aria-label={labels.clear} className={slot('clear', 'Clear')}>
                <XGlyph unstyled={unstyled} className={unstyled ? undefined : 'size-3'} strokeWidth={2.5} />
              </SearchField.Button>
            ) : null}
          </div>
        </SearchComboBox.Field>

        {toolbar != null && toolbar !== false ? <div {...part('toolbar')} className={slot('toolbar', 'Toolbar')}>{toolbar}</div> : null}

        {activeFilters?.length ? (
          <TagGroup
            {...part('filters')}
            unstyled={unstyled}
            aria-label={labels.filters}
            className={slot('filters', 'Filters')}
            {...(onRemoveFilter ? { onRemove: (keys: Set<string | number>) => {
                    if (activeFilters.every((filter) => keys.has(filter.id))) inputRef.current?.focus();
                    keys.forEach((key) => onRemoveFilter(String(key)));
                  } } : {})}
          >
            <TagGroup.List items={activeFilters} dependencies={[onRemoveFilter !== undefined]}>
              {(filter: CEVSearchFilterTag) => (
                <TagGroup.Tag id={filter.id} textValue={filter.label}>
                  {filter.label}
                  {onRemoveFilter ? <TagGroup.Remove aria-label={labels.removeFilter(filter.label)}><XGlyph unstyled={unstyled} className={unstyled ? undefined : 'size-3'} strokeWidth={2.5} /></TagGroup.Remove> : null}
                </TagGroup.Tag>
              )}
            </TagGroup.List>
          </TagGroup>
        ) : null}

        {!typed && recent?.length ? (
          <div {...part('recent')} role="group" aria-label={labels.recent} className={slot('recent', 'Recent')}>
            <span aria-hidden="true">{labels.recent}</span>
            {recent.map((entry) => (
              <Button
                key={entry}
                unstyled={unstyled}
                variant="outline"
                size="sm"
                className={slot('recentItem', 'RecentItem')}
                onPress={fromField(() => {
                  if (onRecentSelect) onRecentSelect(entry);
                  else {
                    search.setInputValue(entry);
                    search.flush(entry);
                  }
                })}
              >
                {entry}
              </Button>
            ))}
          </div>
        ) : null}

        {data?.degraded ? (
          <InlineAlert {...part('notice')} unstyled={unstyled} tone="warning" className={slot('notice', 'Notice')}>
            {data.degraded.warning}
          </InlineAlert>
        ) : null}

        {/* A merged client answers when any source does; a source that failed is named here, beside the others' hits. */}
        {failedSources.length ? (
          <InlineAlert {...part('sources')} unstyled={unstyled} tone="danger" className={slot('sources', 'Sources')} title={labels.failed} action={retryButton}>
            {failedSources.map(([source, text]) => (
              <div key={source}>{labels.sourceFailed(source, text)}</div>
            ))}
          </InlineAlert>
        ) : null}

        <SearchComboBox.Status className={slot('status', 'Status')}>
          {/* An error is announced by its alert below; typing announces nothing until a request starts. */}
          {state === 'idle' || state === 'error' ? null : state === 'loading' ? labels.searching : data ? labels.summary(data, { limit, hasMore }) : null}
        </SearchComboBox.Status>

        {busy ? <ProgressBar {...part('busy')} unstyled={unstyled} isIndeterminate aria-label={labels.searching} className={slot('busy', 'Busy')} /> : null}

        {/* Retry is a control, so the error sits beside the list: an option may not hold one. */}
        {state === 'error' ? (
          <InlineAlert
            {...part('error')}
            unstyled={unstyled}
            tone="danger"
            className={slot('error', 'Error')}
            title={labels.failed}
            action={retryButton}
          >
            {message(error)}
          </InlineAlert>
        ) : null}

        <SearchComboBox.List<H | HitGroup<H>>
          aria-label={labels.results}
          className={slot('list', 'List')}
          data-stale={search.isStale || undefined}
          items={groups ?? hits}
          // The item render reads these; without them the collection keeps the cards it already rendered.
          dependencies={[density, renderHit, formatScore, getHref, groups !== null]}
          onAction={(key) => {
            const index = hits.findIndex((entry) => entry.id === key);
            if (index >= 0) onAction?.(hits[index]!, { position: index + 1, query: search.dataQuery, mode: data!.mode });
          }}
          // No empty state unless a query answered with nothing: an empty placeholder option has no name.
          // A failed source is not "no matches": its notice above says what happened.
          {...(state === 'done' && hits.length === 0 && failedSources.length === 0
            ? { renderEmptyState: () => <div {...part('empty')} className={slot('empty', 'Empty')}>{labels.empty(search.query)}</div> }
            : {})}
        >
          {(entry) =>
            isGroup(entry) ? (
              <ListBox.Section id={`group:${entry.id}`} className={slot('group', 'Group')}>
                <Header {...part('group-header')} unstyled={unstyled} className={slot('groupHeader', 'GroupHeader')}>
                  <span className={unstyled ? undefined : 'min-w-0 truncate'}>{entry.title}</span>
                  <span className={slot('groupCount', 'GroupCount')}>{labels.groupCount(entry.hits.length)}</span>
                </Header>
                <Collection items={entry.hits} dependencies={[entry.title, density, renderHit, formatScore, getHref]}>{(hit) => option(hit, entry.title)}</Collection>
              </ListBox.Section>
            ) : (
              option(entry)
            )
          }
        </SearchComboBox.List>

        {state === 'done' && hits.length === 0 && failedSources.length === 0 && (otherModes.length > 0 || onClearFilters) ? (
          <div {...part('empty-actions')} className={slot('emptyActions', 'EmptyActions')}>
            {onClearFilters ? <Button unstyled={unstyled} variant="outline" size="sm" onPress={fromField(onClearFilters)}>{labels.clearFilters}</Button> : null}
            {otherModes.map((option) => (
              <Button key={option.id} unstyled={unstyled} variant="outline" size="sm" onPress={fromField(() => pickMode(option.id))}>{labels.tryMode(option)}</Button>
            ))}
          </div>
        ) : null}

        {search.canLoadMore || search.isLoadingMore ? (
          <Button ref={moreRef} {...part('more')} unstyled={unstyled} variant="outline" size="sm" className={slot('more', 'More')} isPending={search.isLoadingMore} onPress={search.loadMore}>{labels.showMore}</Button>
        ) : null}
      </SearchComboBox>
    </div>
  );

  if (presentation === 'inline') return body;
  return (
    <Modal unstyled={unstyled} isDismissable isOpen={openProp ?? ownOpen} onOpenChange={setOpen}>
      <Dialog unstyled={unstyled} aria-label={labels.field} className={slot('dialog', 'Dialog')}>
        <RemoveButton slot="close" unstyled={unstyled} label={labels.close} className={slot('close', 'Close')} />
        {body}
      </Dialog>
    </Modal>
  );
}

function DefaultHit<H extends CEVSearchHit>({ hit, density, highlighted, unstyled, formatScore, className, titled }: {
  hit: H;
  density: SearchResultCardDensity;
  highlighted: boolean;
  unstyled: boolean | undefined;
  formatScore: ((hit: H) => { text: string; explanation: string }) | undefined;
  className: string;
  /** False under a heading that already says the title: the option keeps it as its name only. */
  titled: boolean;
}) {
  const score = formatScore?.(hit);
  const cut = density === 'compact' ? excerpt : (text: string) => text;
  const scoreText = score ? <SearchResultCard.Score explanation={score.explanation}>{score.text}</SearchResultCard.Score> : null;
  const snippet = <Text slot="description"><HighlightedText unstyled={unstyled} startSel={OPEN} stopSel={CLOSE} value={hit.snippet.marked ? cut(hit.snippet.marked) : null} fallback={cut(hit.snippet.text)} /></Text>;
  return (
    <SearchResultCard unstyled={unstyled} density={density} highlighted={highlighted} data-source={hit.source} className={className}>
      {/* The option's name is the title and its description the snippet, not the whole card. */}
      {titled ? null : <VisuallyHidden><Text slot="label">{hit.title}</Text></VisuallyHidden>}
      {titled ? (
        <>
          <SearchResultCard.Header>
            <SearchResultCard.Title title={hit.title}>
              <Text slot="label"><HighlightedText unstyled={unstyled} startSel={OPEN} stopSel={CLOSE} value={hit.titleMarked ?? null} fallback={hit.title} /></Text>
            </SearchResultCard.Title>
            {scoreText}
          </SearchResultCard.Header>
          <SearchResultCard.Snippet>{snippet}</SearchResultCard.Snippet>
        </>
      ) : (
        <SearchResultCard.Header className={unstyled ? undefined : 'items-start'}>
          <SearchResultCard.Snippet className={unstyled ? undefined : 'mt-0 flex-1'}>{snippet}</SearchResultCard.Snippet>
          {scoreText}
        </SearchResultCard.Header>
      )}
    </SearchResultCard>
  );
}
