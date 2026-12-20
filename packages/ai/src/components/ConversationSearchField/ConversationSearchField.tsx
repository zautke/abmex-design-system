// ConversationSearchField: the search box of the conversations list. A ui-v2 SearchField (RAC
// SearchField), which brings the clear button, Escape-to-clear and the labelling. The visible
// label stays hidden because the drawer already names this region.
import type { Ref } from 'react';
import { SearchField, type SearchFieldProps } from '@abmex/ui-v2/SearchField';
import { cn } from '../cn';

export interface ConversationSearchFieldProps
  extends Omit<SearchFieldProps, 'value' | 'onChange' | 'children' | 'className' | 'aria-label'> {
  value: string;
  onChange: (next: string) => void;
  placeholder?: string;
  label?: string;
  /**
   * Classes added after the identity class `abmex-ConversationSearchField` and the default classes.
   * @default 'abmex-ConversationSearchField'
   */
  className?: string;
  ref?: Ref<HTMLDivElement>;
}

function MagnifyingGlass() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      className="pointer-events-none absolute left-2 size-4 text-fg-muted"
      aria-hidden
    >
      <circle cx="11" cy="11" r="8" />
      <path d="m21 21-4.3-4.3" />
    </svg>
  );
}

function X() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className="size-3.5" aria-hidden>
      <path d="M18 6 6 18" />
      <path d="m6 6 12 12" />
    </svg>
  );
}

export function ConversationSearchField({
  value,
  onChange,
  placeholder = 'Search conversations…',
  label = 'Search conversations',
  className,
  ...props
}: ConversationSearchFieldProps) {
  return (
    <SearchField
      aria-label={label}
      data-slot="conversation-search-field"
      {...props}
      value={value}
      onChange={onChange}
      className={cn('abmex-ConversationSearchField w-full', className)}
    >
      <div className="relative flex items-center">
        <MagnifyingGlass />
        <SearchField.Input placeholder={placeholder} className="pl-8 pr-8" />
        <SearchField.Button className="absolute right-0.5 size-7 px-0">
          <X />
        </SearchField.Button>
      </div>
    </SearchField>
  );
}
