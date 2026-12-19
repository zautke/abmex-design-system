import preview from '@abmex/storybook/preview';
import { useState } from 'react';
import { fn } from 'storybook/test';
import { ListBox } from '../ListBox/ListBox';
import { SearchField } from '../SearchField/SearchField';
import { useFakeSearch, type Hit } from './fixtures';
import { SearchComboBox, type SearchComboBoxProps } from './SearchComboBox';

// A search box whose suggestions are the result list itself, inline in the layout.
// The story searches a local corpus with a delay; a consumer loads its own results
// in onQueryChange and passes them to the List.
function Demo({ onAction, onSubmit, ...args }: Omit<SearchComboBoxProps<Hit>, 'children'> & { onAction?: (key: unknown) => void; onSubmit?: (value: string) => void }) {
  const [query, setQuery] = useState(args.defaultInputValue?.trim() ?? '');
  const { items, loading } = useFakeSearch(query);
  return (
    <SearchComboBox<Hit>
      {...args}
      loading={loading}
      onQueryChange={(q) => {
        setQuery(q);
        args.onQueryChange?.(q);
      }}
      className="h-96 max-w-96"
    >
      <SearchComboBox.Field onSubmit={onSubmit}>
        <SearchField.Label>Search conversations</SearchField.Label>
        <div className="flex items-center gap-1">
          <SearchField.Input placeholder="Try “search” or “docker”" />
          <SearchField.Button aria-label="Clear search">✕</SearchField.Button>
        </div>
      </SearchComboBox.Field>
      <SearchComboBox.Status>{!query ? 'Type to search' : loading ? 'Searching…' : `${items.length} ${items.length === 1 ? 'result' : 'results'}`}</SearchComboBox.Status>
      <SearchComboBox.List aria-label="Results" items={query ? items : []} onAction={onAction} renderEmptyState={query && !loading ? () => `No matches for “${query}”` : undefined}>
        {(item) => (
          <ListBox.Item id={item.id} textValue={item.title} className="flex-col items-start py-1">
            <span className="font-medium">{item.title}</span>
            <span className="text-fg-muted">{item.snippet}</span>
          </ListBox.Item>
        )}
      </SearchComboBox.List>
    </SearchComboBox>
  );
}

const meta = preview.meta({
  title: 'ABMEX/UI-v2/SearchComboBox',
  component: SearchComboBox,
  args: { children: undefined, debounce: 200, disableAutoFocusFirst: true, disableVirtualFocus: false, unstyled: false, onQueryChange: fn(), onInputChange: fn() },
  argTypes: {
    debounce: { control: { type: 'number', min: 0, step: 50 } },
    defaultInputValue: { control: 'text' },
    inputValue: { control: false },
    loading: { control: false },
    filter: { control: false },
    className: { control: false },
    children: { control: false },
  },
  render: (args) => <Demo {...args} onAction={fn()} onSubmit={fn()} />,
});

/** Type to search; arrows move the highlight while the caret stays in the field; Enter runs the highlighted result or, with none, submits. */
export const Default = meta.story({});
/** Opens with a query already in the field, as when a link carries it. */
export const WithQuery = meta.story({ args: { defaultInputValue: 'search' } });
/** The first result is highlighted after each change, so Enter opens it (React Aria's default). */
export const HighlightFirst = meta.story({ args: { defaultInputValue: 'e', disableAutoFocusFirst: false } });
/** No ABMEX classes on the root or its parts. */
export const Unstyled = meta.story({ args: { defaultInputValue: 'docker', unstyled: true } });
