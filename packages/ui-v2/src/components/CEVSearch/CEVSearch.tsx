// CEVSearch: a compound over SearchComboBox for search-as-you-type against any
// backend. The caller injects a client (`{ search(request, { signal }) }`); the
// component never fetches by itself and knows no endpoint. It renders a mode
// switch, the field, recent queries, a notice when the answer was degraded, a
// live summary, an error with Retry, and the hits as SearchResultCards in the
// SearchComboBox list. `presentation` picks the shell: `inline` renders the
// body in the flow (a sidebar), `modal` renders the same body in a Modal with a
// Dialog. State and requests come from `useCEVSearch`.
//
// From claude-export-viewer's SearchModal and chatgpt-index's SearchBox; the
// `CEV` prefix names the donor (owner ruling 2026-12-21).
import { useState, type ReactNode, type Ref } from 'react';
import { tv } from 'tailwind-variants';
import { cn, useDefaults, type StyleContract } from '../../contract/contract';
import { useCEVSearch, type CEVSearchClient, type CEVSearchHit, type CEVSearchMode, type CEVSearchResponse, type CEVSearchState, type UseCEVSearchOptions } from '../../hooks/useCEVSearch';
import { Button } from '../Button/Button';
import { Dialog } from '../Dialog/Dialog';
import { HighlightedText } from '../HighlightedText/HighlightedText';
import { InlineAlert } from '../InlineAlert/InlineAlert';
import { ListBox } from '../ListBox/ListBox';
import { Modal } from '../Modal/Modal';
import { ProgressBar } from '../ProgressBar/ProgressBar';
import { RemoveButton } from '../RemoveButton/RemoveButton';
import { SearchComboBox } from '../SearchComboBox/SearchComboBox';
import { SearchField } from '../SearchField/SearchField';
import { SearchResultCard, type SearchResultCardDensity } from '../SearchResultCard/SearchResultCard';
import { ToggleButton } from '../ToggleButton/ToggleButton';
import { ToggleButtonGroup } from '../ToggleButtonGroup/ToggleButtonGroup';
import { Tooltip, TooltipTrigger } from '../Tooltip/Tooltip';

/** CEVSearch's look as a recipe, one function per part (OD-1). */
export const cevSearchVariants = tv({
  slots: {
    root: 'flex min-h-0 flex-col gap-2',
    modes: 'self-start',
    mode: '',
    hint: '',
    combo: 'min-h-0 flex-1',
    field: '',
    input: '',
    recent: 'flex flex-wrap items-center gap-1 text-xs text-fg-muted',
    recentItem: '',
    notice: '',
    status: '',
    busy: 'w-full',
    error: '',
    sources: '',
    list: 'gap-0 p-0',
    // A hit is a card, not a one-line option: the card owns the padding and the highlight.
    item: 'block min-h-0 p-0 outline-none',
    // surface-3, one step above surface-2: in a Modal the hits sit on the overlay colour, which a theme
    // may set equal to surface-2 (the cev theme does), and the highlight must stay visible there.
    card: 'hover:bg-surface-3 data-highlighted:bg-surface-3',
    empty: 'px-2 py-3 text-sm text-fg-muted',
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
  /** One source of a merged client failed while others answered: the line shown for it. */
  sourceFailed: (source: string, message: string) => ReactNode;
  empty: (query: string) => ReactNode;
  /** The live summary under the field once a query answered. */
  summary: (response: CEVSearchResponse, options: { limit: number }) => ReactNode;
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
  sourceFailed: (source, message) => `${source}: ${message}`,
  empty: (query) => `No matches for “${query}”.`,
  summary: (response, { limit }) =>
    `${response.hits.length === limit ? 'top ' : ''}${response.hits.length} ${response.hits.length === 1 ? 'hit' : 'hits'} · ${response.mode} · ${Math.round(response.tookMs)} ms`,
};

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
    Pick<UseCEVSearchOptions<F, H>, 'limit' | 'filters' | 'debounce' | 'enabled' | 'inputValue' | 'defaultInputValue' | 'onInputChange' | 'onQueryChange' | 'onSettled'> {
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
  onAction?: (hit: H) => void;
  /** Enter with no hit highlighted: the trimmed field value. */
  onSubmit?: (query: string) => void;
  /** Recent queries, shown while the field is empty. */
  recent?: string[];
  /** A recent query was picked. Without it, picking one fills the field. */
  onRecentSelect?: (query: string) => void;
  /** The content of one result. @default a SearchResultCard with the title, the score and the snippet */
  renderHit?: (hit: H, state: { density: SearchResultCardDensity; highlighted: boolean }) => ReactNode;
  /** The score text of the default card and the sentence that explains it, for example `formatScore` from `@abmex/search`. Without it the default card shows no score. */
  formatScore?: (hit: H) => { text: string; explanation: string };
  /** Texts, merged over the English defaults. */
  labels?: Partial<CEVSearchLabels>;
  /** Classes for the parts the component renders by itself (OD-2). */
  slotProps?: Partial<Record<Exclude<CEVSearchSlot, 'root'>, { className?: string }>>;
}

function message(error: unknown): string {
  return error instanceof Error ? error.message : typeof error === 'string' ? error : '';
}

export function CEVSearch<F = Record<string, unknown>, H extends CEVSearchHit = CEVSearchHit>(input: CEVSearchProps<F, H>) {
  const {
    presentation = 'inline', density = 'compact', unstyled, className, ref,
    client, data: dataProp, state: stateProp, error: errorProp, onRetry,
    modes = CEV_SEARCH_MODES, mode: modeProp, defaultMode, onModeChange,
    isOpen: openProp, defaultOpen = false, onOpenChange,
    limit = 20, filters, debounce, enabled = true, inputValue, defaultInputValue, onInputChange, onQueryChange, onSettled,
    onAction, onSubmit, recent, onRecentSelect, renderHit, formatScore, slotProps,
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
    client, mode: clientMode, limit, filters, debounce, enabled: enabled && open,
    inputValue, defaultInputValue, onInputChange, onQueryChange, onSettled,
  });
  const typed = search.inputValue.trim() !== '';
  // Without a client the caller owns the request; the hook still owns the input.
  const state: CEVSearchState = client ? search.state : !typed ? 'idle' : (stateProp ?? (dataProp ? 'done' : 'idle'));
  const data = client ? search.data : state === 'idle' || state === 'error' ? undefined : dataProp;
  const error = client ? search.error : errorProp;
  const retry = client ? search.retry : onRetry;
  const busy = state === 'pending' || state === 'loading';
  const hits = data?.hits ?? [];
  const failedSources = Object.entries(data?.sources ?? {}).flatMap(([source, result]) => (result.error !== undefined ? [[source, result.error] as const] : []));

  const slot = (name: Exclude<CEVSearchSlot, 'root'>, identity: string) => cn(`abmex-CEVSearch-${identity}`, !unstyled && styles[name](), slotProps?.[name]?.className);
  const part = (name: string) => ({ 'data-slot': `cev-search-${name}` });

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
            setOwnMode(next);
            onModeChange?.(next);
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
          onSubmit={(value) => onSubmit?.(value.trim())}
        >
          <SearchField.Input className={slot('input', 'Input')} placeholder={labels.placeholder} />
        </SearchComboBox.Field>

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
                onPress={(event) => {
                  // The chips leave the page once the field has text: move focus to the field first, or it falls to <body>.
                  event.target.closest('[role="group"]')?.parentElement?.querySelector('input')?.focus();
                  if (onRecentSelect) onRecentSelect(entry);
                  else search.setInputValue(entry);
                }}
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
          <InlineAlert {...part('sources')} unstyled={unstyled} tone="danger" className={slot('sources', 'Sources')} title={labels.failed}>
            {failedSources.map(([source, text]) => (
              <div key={source}>{labels.sourceFailed(source, text)}</div>
            ))}
          </InlineAlert>
        ) : null}

        <SearchComboBox.Status className={slot('status', 'Status')}>
          {state === 'idle' ? null : busy ? labels.searching : state === 'error' ? labels.failed : data ? labels.summary(data, { limit }) : null}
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
            action={retry ? <Button unstyled={unstyled} variant="outline" size="sm" className={unstyled ? undefined : 'border-current'} onPress={retry}>{labels.retry}</Button> : undefined}
          >
            {message(error)}
          </InlineAlert>
        ) : null}

        <SearchComboBox.List<H>
          aria-label={labels.results}
          className={slot('list', 'List')}
          items={hits}
          // The item render reads these; without them the collection keeps the cards it already rendered.
          dependencies={[density, renderHit, formatScore]}
          onAction={(key) => {
            const hit = hits.find((entry) => entry.id === key);
            if (hit) onAction?.(hit);
          }}
          // No empty state unless a query answered with nothing: an empty placeholder option has no name.
          // A failed source is not "no matches": its notice above says what happened.
          {...(state === 'done' && hits.length === 0 && failedSources.length === 0
            ? { renderEmptyState: () => <div {...part('empty')} className={slot('empty', 'Empty')}>{labels.empty(search.query)}</div> }
            : {})}
        >
          {(hit) => (
            <ListBox.Item id={hit.id} textValue={hit.title} className={slot('item', 'Item')}>
              {({ isFocused }) =>
                renderHit ? renderHit(hit, { density, highlighted: isFocused }) : <DefaultHit hit={hit} density={density} highlighted={isFocused} unstyled={unstyled} formatScore={formatScore} className={slot('card', 'Card')} />
              }
            </ListBox.Item>
          )}
        </SearchComboBox.List>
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

function DefaultHit<H extends CEVSearchHit>({ hit, density, highlighted, unstyled, formatScore, className }: {
  hit: H;
  density: SearchResultCardDensity;
  highlighted: boolean;
  unstyled: boolean | undefined;
  formatScore: ((hit: H) => { text: string; explanation: string }) | undefined;
  className: string;
}) {
  const score = formatScore?.(hit);
  return (
    <SearchResultCard unstyled={unstyled} density={density} highlighted={highlighted} data-source={hit.source} className={className}>
      <SearchResultCard.Header>
        <SearchResultCard.Title title={hit.title}>
          <HighlightedText unstyled={unstyled} startSel="<mark>" stopSel="</mark>" value={hit.titleMarked ?? null} fallback={hit.title} />
        </SearchResultCard.Title>
        {score ? <SearchResultCard.Score explanation={score.explanation}>{score.text}</SearchResultCard.Score> : null}
      </SearchResultCard.Header>
      <SearchResultCard.Snippet>
        <HighlightedText unstyled={unstyled} startSel="<mark>" stopSel="</mark>" value={hit.snippet.marked ?? null} fallback={hit.snippet.text} />
      </SearchResultCard.Snippet>
    </SearchResultCard>
  );
}
