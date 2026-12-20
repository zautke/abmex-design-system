// SearchComboBox: a compound on RAC Autocomplete. A search field whose
// suggestions are an inline result list, not a popover: the list stays on
// screen and scrolls in place while the field keeps focus. RAC Autocomplete
// renders no element; it links the field and the list through contexts and
// owns the input value and the virtual focus (arrows move the highlight in the
// list while the caret stays in the field). The root adds a wrapper element,
// the debounced trimmed query (`onQueryChange`) and the loading flag.
//
// Parts: Field (the ABMEX SearchField; its own parts go inside), Status (a
// polite live region for the result summary), List (the ABMEX ListBox; items
// are ListBox.Item).
import { useEffect, useEffectEvent, useState, type ReactElement, type Ref } from 'react';
import { useObjectRef } from 'react-aria/useObjectRef';
import { Autocomplete as RACAutocomplete, type AutocompleteProps as RACAutocompleteProps } from 'react-aria-components/Autocomplete';
import { tv } from 'tailwind-variants';
import { createCompoundContext, mergeClassName, partOf, useDefaults, type StyleContract } from '../../contract/contract';
import { ListBox, type ListBoxProps } from '../ListBox/ListBox';
import { SearchField, type SearchFieldProps } from '../SearchField/SearchField';
import { Text, type TextProps } from '../Text/Text';

/** SearchComboBox's look as a recipe, one function per part (OD-1). */
export const searchComboBoxVariants = tv({
  slots: {
    root: 'flex min-h-0 flex-col gap-2',
    field: '',
    status: 'text-sm',
    list: 'min-h-0 flex-1',
  },
});
const styles = searchComboBoxVariants();

export interface SearchComboBoxOwnProps extends StyleContract {
  /** The trimmed input value, once it has been stable for `debounce` ms. Fires on mount and whenever the trimmed value changes. */
  onQueryChange?: (query: string) => void;
  /** Milliseconds the value must stay unchanged before `onQueryChange` fires. @default 200 */
  debounce?: number;
  /** The consumer is loading items: sets `aria-busy` and `data-loading` on the List. @default false */
  loading?: boolean;
}

declare module '../../contract/contract' {
  interface ComponentDefaults { SearchComboBox?: Pick<SearchComboBoxOwnProps, 'unstyled' | 'debounce'> }
}

export interface SearchComboBoxProps<T = object> extends RACAutocompleteProps<T>, SearchComboBoxOwnProps {
  /**
   * Whether to highlight the first item after the value changes. ABMEX defaults it to `true`
   * (RAC: `false`) so Enter with nothing highlighted submits the field.
   * @default true
   */
  disableAutoFocusFirst?: boolean;
  /**
   * Classes added after the identity class `abmex-SearchComboBox` and the ABMEX default
   * classes (dropped by `unstyled`).
   * @default 'abmex-SearchComboBox'
   */
  className?: string;
  ref?: Ref<HTMLDivElement>;
}
export type SearchComboBoxFieldProps = SearchFieldProps;
export type SearchComboBoxStatusProps = TextProps;
export type SearchComboBoxListProps<T = object> = ListBoxProps<T>;

const [Scope, usePart] = createCompoundContext<StyleContract & { loading?: boolean }>('SearchComboBox');

function Root<T extends object>(input: SearchComboBoxProps<T>) {
  const {
    unstyled,
    className,
    ref,
    onQueryChange,
    debounce = 200,
    loading,
    inputValue,
    defaultInputValue,
    onInputChange,
    disableAutoFocusFirst = true,
    ...props
  } = useDefaults('SearchComboBox', input);
  const [own, setOwn] = useState(defaultInputValue ?? '');
  const query = (inputValue ?? own).trim();
  const emit = useEffectEvent((value: string) => onQueryChange?.(value));
  useEffect(() => {
    const timer = setTimeout(() => emit(query), debounce);
    return () => clearTimeout(timer);
  }, [query, debounce]);
  return (
    <Scope value={{ unstyled, loading }}>
      <div ref={ref} data-slot="search-combo-box" className={mergeClassName(className, unstyled, 'abmex-SearchComboBox', styles.root())}>
        <RACAutocomplete<T>
          {...props}
          disableAutoFocusFirst={disableAutoFocusFirst}
          inputValue={inputValue ?? own}
          onInputChange={(value) => {
            setOwn(value);
            onInputChange?.(value);
          }}
        />
      </div>
    </Scope>
  );
}

// RAC Autocomplete runs the highlighted item on Enter but still lets the
// field's own Enter through, so SearchField would also submit. A highlight is
// visible on the input as aria-activedescendant; submit only without one.
function Field({ ref, onSubmit, ...props }: SearchComboBoxFieldProps) {
  const root = useObjectRef(ref);
  return (
    <SearchField
      {...props}
      ref={root}
      onSubmit={(value) => {
        if (!root.current?.querySelector('input')?.getAttribute('aria-activedescendant')) onSubmit?.(value);
      }}
    />
  );
}

function Status(props: SearchComboBoxStatusProps) {
  return <Text role="status" aria-live="polite" {...props} />;
}

// RAC ListBox drops aria-busy from its props, so it is added on the element
// through RAC `render`, in front of a consumer's own `render`.
function List<T extends object>({ render, ...props }: SearchComboBoxListProps<T>) {
  const { loading } = usePart('List');
  return (
    <ListBox<T>
      {...props}
      data-loading={loading || undefined}
      render={(dom, state) => {
        const busy = { ...dom, 'aria-busy': loading || undefined };
        return render ? render(busy, state) : <div {...busy} />;
      }}
    />
  );
}

/** `SearchComboBox` (root) with `.Field`, `.Status` and `.List`. */
export const SearchComboBox = Object.assign(Root, {
  Field: partOf<SearchComboBoxFieldProps>(usePart, 'SearchComboBox', 'Field', Field),
  Status: partOf<SearchComboBoxStatusProps>(usePart, 'SearchComboBox', 'Status', Status, { preset: { tone: 'muted' }, defaults: styles.status() }),
  List: partOf<SearchComboBoxListProps>(usePart, 'SearchComboBox', 'List', List as (props: SearchComboBoxListProps) => ReactElement, { defaults: styles.list() }) as <T>(
    props: SearchComboBoxListProps<T>,
  ) => ReactElement,
});
