// React Aria's hooks examples for ListBox, Select, ComboBox and Autocomplete,
// styled with ABMEX tokens (story support, not exported). Collections are built
// from React Stately's Item and Section elements.
import { useRef, useState, type FormEvent, type ReactNode, type RefObject } from 'react';
import { mergeProps } from 'react-aria/mergeProps';
import { useAutocomplete } from 'react-aria/useAutocomplete';
import { useComboBox, type AriaComboBoxProps } from 'react-aria/useComboBox';
import { useFilter } from 'react-aria/useFilter';
import { useFocusRing } from 'react-aria/useFocusRing';
import { useListBox, useListBoxSection, useOption, type AriaListBoxOptions } from 'react-aria/useListBox';
import { useSearchField } from 'react-aria/useSearchField';
import { useHiddenSelect, useSelect, type AriaHiddenSelectProps, type AriaSelectOptions } from 'react-aria/useSelect';
import { Item } from 'react-stately/Item';
import { Section } from 'react-stately/Section';
import { useComboBoxState } from 'react-stately/useComboBoxState';
import { useListState, type ListProps, type ListState } from 'react-stately/useListState';
import { useSearchFieldState } from 'react-stately/useSearchFieldState';
import { useSelectState, type SelectState, type SelectStateOptions } from 'react-stately/useSelectState';
import { Button } from './button';
import { Popover } from './overlay';
import { look, useMark } from './shared';

type Node<T> = NonNullable<ReturnType<ListState<T>['collection']['getItem']>>;

export interface ListBoxProps<T> extends AriaListBoxOptions<T> {
  state: ListState<T>;
  /** Set when another hook needs the list element (a combo box or autocomplete). */
  listBoxRef?: RefObject<HTMLUListElement | null>;
}

export function ListBox<T>({ state, listBoxRef, ...props }: ListBoxProps<T>) {
  const ownRef = useRef<HTMLUListElement>(null);
  const ref = listBoxRef ?? ownRef;
  const { listBoxProps, labelProps } = useListBox(props, state, ref);
  return (
    <div className="flex flex-col gap-1">
      {props.label && <div {...labelProps} className={look.label}>{props.label}</div>}
      <ul
        {...listBoxProps}
        {...useMark('useListBox')}
        ref={ref}
        className={`m-0 flex max-h-60 w-56 list-none flex-col gap-0.5 overflow-auto rounded-base border border-border bg-surface p-1 ${look.focusRing} focus-visible:outline-solid focus-visible:outline-focus ${look.mark}`}>
        {[...state.collection].map((item) =>
          item.type === 'section' ? <ListBoxSection key={item.key} section={item} state={state} /> : <Option key={item.key} item={item} state={state} />,
        )}
      </ul>
    </div>
  );
}

export function ListBoxSection<T>({ section, state }: { section: Node<T>; state: ListState<T> }) {
  const { itemProps, headingProps, groupProps } = useListBoxSection({ heading: section.rendered, 'aria-label': section['aria-label'] });
  return (
    <li {...itemProps} {...useMark('useListBoxSection')} className={`rounded-base ${look.mark}`}>
      {section.rendered && <span {...headingProps} className={`block ${look.sectionHeading}`}>{section.rendered}</span>}
      <ul {...groupProps} className="m-0 flex list-none flex-col gap-0.5 p-0">
        {[...state.collection.getChildren!(section.key)].map((node) => <Option key={node.key} item={node} state={state} />)}
      </ul>
    </li>
  );
}

export function Option<T>({ item, state }: { item: Node<T>; state: ListState<T> }) {
  const ref = useRef<HTMLLIElement>(null);
  const { optionProps, isSelected, isFocused, isDisabled } = useOption({ key: item.key }, state, ref);
  const { focusProps, isFocusVisible } = useFocusRing();
  return (
    <li
      {...mergeProps(optionProps, focusProps)}
      {...useMark('useOption')}
      ref={ref}
      className={`${look.option} ${look.mark}`}
      data-selected={isSelected || undefined}
      data-focused={isFocused || undefined}
      data-focus-visible={isFocusVisible || undefined}
      data-disabled={isDisabled || undefined}>
      <span aria-hidden="true" className="w-3">{isSelected ? '✓' : ''}</span>
      {item.rendered}
    </li>
  );
}

export interface ListBoxExampleProps extends Omit<AriaListBoxOptions<object>, 'children'>, Omit<ListProps<object>, 'children'> {}

/** The ListBox example: two sections of options. */
export function ListBoxExample(props: ListBoxExampleProps) {
  const state = useListState<object>({
    ...props,
    children: [
      <Section key="fruit" title="Fruit">
        <Item key="apple">Apple</Item>
        <Item key="banana">Banana</Item>
        <Item key="orange">Orange</Item>
      </Section>,
      <Section key="vegetables" title="Vegetables">
        <Item key="cabbage">Cabbage</Item>
        <Item key="broccoli">Broccoli</Item>
        <Item key="carrots">Carrots</Item>
      </Section>,
    ],
  });
  return <ListBox {...props} state={state} />;
}

export interface HiddenSelectProps<T> extends AriaHiddenSelectProps {
  state: SelectState<T>;
  triggerRef: RefObject<HTMLButtonElement | null>;
}

export function HiddenSelect<T>({ state, triggerRef, ...props }: HiddenSelectProps<T>) {
  const { containerProps, selectProps } = useHiddenSelect(props, state, triggerRef);
  // A visually hidden native <select> carries the value into forms and browser autofill.
  return (
    <div {...containerProps} {...useMark('useHiddenSelect')}>
      <label>
        {props.label}
        <select {...selectProps}>
          <option />
          {[...state.collection.getKeys()].map((key) => {
            const item = state.collection.getItem(key);
            return item?.type === 'item' ? <option key={item.key} value={item.key}>{item.textValue}</option> : null;
          })}
        </select>
      </label>
    </div>
  );
}

export interface SelectProps extends AriaSelectOptions<object>, Omit<SelectStateOptions<object>, 'children'> {
  children?: SelectStateOptions<object>['children'];
}

export function Select(props: SelectProps) {
  const state = useSelectState<object>({ ...props, children: props.children ?? animalItems });
  const triggerRef = useRef<HTMLButtonElement>(null);
  const { labelProps, triggerProps, valueProps, menuProps } = useSelect(props, state, triggerRef);
  return (
    <div {...useMark('useSelect')} className={`inline-flex flex-col gap-1 rounded-base ${look.mark}`}>
      <div {...labelProps} className={look.label}>{props.label}</div>
      <HiddenSelect state={state} triggerRef={triggerRef} label={props.label} name={props.name} isDisabled={props.isDisabled} />
      <Button {...triggerProps} buttonRef={triggerRef}>
        <span {...valueProps}>{state.selectedItem?.rendered ?? props.placeholder ?? 'Select an option'}</span>
        <span aria-hidden="true">▾</span>
      </Button>
      {state.isOpen && (
        <Popover state={state} triggerRef={triggerRef} placement="bottom start">
          <ListBox {...menuProps} state={state} />
        </Popover>
      )}
    </div>
  );
}

const animalItems = [<Item key="red panda">Red panda</Item>, <Item key="cat">Cat</Item>, <Item key="dog">Dog</Item>, <Item key="aardvark">Aardvark</Item>];

/** The HiddenSelect example: a select in a form; submitting shows the value the hidden select sent. */
export function SelectForm(props: SelectProps) {
  const [sent, setSent] = useState('');
  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSent(new URLSearchParams(new FormData(e.currentTarget) as unknown as Record<string, string>).toString());
  };
  return (
    <form onSubmit={onSubmit} className="flex flex-col items-start gap-3">
      <Select {...props} />
      <Button type="submit">Submit</Button>
      <output className="text-sm text-fg-muted">{sent ? `Sent: ${sent}` : 'Nothing sent yet'}</output>
    </form>
  );
}

export interface ComboBoxProps extends Omit<AriaComboBoxProps<object>, 'children' | 'inputRef' | 'buttonRef' | 'listBoxRef' | 'popoverRef'> {
  children?: AriaComboBoxProps<object>['children'];
}

export function ComboBox(props: ComboBoxProps) {
  const { contains } = useFilter({ sensitivity: 'base' });
  const state = useComboBoxState<object>({ ...props, children: props.children ?? animalItems, defaultFilter: contains });
  const inputRef = useRef<HTMLInputElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const listBoxRef = useRef<HTMLUListElement>(null);
  const popoverRef = useRef<HTMLDivElement>(null);
  const { labelProps, inputProps, buttonProps, listBoxProps } = useComboBox({ ...props, inputRef, buttonRef, listBoxRef, popoverRef }, state);
  return (
    <div {...useMark('useComboBox')} className={`inline-flex flex-col gap-1 rounded-base ${look.mark}`}>
      <label {...labelProps} className={look.label}>{props.label}</label>
      <div className="flex gap-1">
        <input {...inputProps} ref={inputRef} className={`${look.input} w-44`} />
        <Button {...buttonProps} buttonRef={buttonRef}><span aria-hidden="true">▾</span></Button>
      </div>
      {state.isOpen && (
        <Popover state={state} triggerRef={inputRef} popoverRef={popoverRef} isNonModal placement="bottom start">
          <ListBox {...listBoxProps} state={state} listBoxRef={listBoxRef} />
        </Popover>
      )}
    </div>
  );
}

export interface AutocompleteProps {
  /** The search field's label. */
  label?: ReactNode;
  /** Whether the first matching option gets virtual focus after each filter. */
  disableAutoFocusFirst?: boolean;
  /** Whether the list is focused directly instead of through virtual focus. */
  disableVirtualFocus?: boolean;
  /** Initial text in the search field. */
  defaultInputValue?: string;
}

const fruits = ['Apple', 'Apricot', 'Banana', 'Blueberry', 'Cherry', 'Grape', 'Kiwi', 'Lemon', 'Mango', 'Orange'];

export function Autocomplete({ label = 'Search fruit', defaultInputValue = '', ...props }: AutocompleteProps) {
  // The autocomplete state: the input text and the option that has virtual focus.
  const [inputValue, setInputValue] = useState(defaultInputValue);
  const [focusedNodeId, setFocusedNodeId] = useState<string | null>(null);
  const state = { inputValue, setInputValue, focusedNodeId, setFocusedNodeId };
  const inputRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const { inputProps, collectionProps, collectionRef } = useAutocomplete({ ...props, inputRef, collectionRef: listRef }, state);
  // The input props go through the input's own hook; the collection props through the list's.
  const searchState = useSearchFieldState({ value: inputValue, onChange: setInputValue });
  const { labelProps, inputProps: searchInputProps } = useSearchField({ ...inputProps, label }, searchState, inputRef);
  const { contains } = useFilter({ sensitivity: 'base' });
  const listState = useListState({ items: fruits.filter((f) => contains(f, inputValue)).map((name) => ({ name })), children: (item) => <Item key={item.name}>{item.name}</Item> });
  return (
    <div {...useMark('useAutocomplete')} className={`inline-flex flex-col gap-2 rounded-base p-1 ${look.mark}`}>
      <label {...labelProps} className={look.label}>{label}</label>
      <input {...searchInputProps} ref={inputRef} className={`${look.input} w-56`} />
      <ListBox {...collectionProps} aria-label="Fruit" selectionMode="single" state={listState} listBoxRef={collectionRef as RefObject<HTMLUListElement | null>} />
    </div>
  );
}
