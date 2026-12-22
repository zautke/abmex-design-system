// ConversationSearchField: the search box of the conversations list. A ui-v2 SearchField (RAC
// SearchField), which brings the clear button, Escape-to-clear and the labelling. The visible
// label stays hidden because the drawer already names this region.
import type { Ref } from 'react';
import { SearchGlyph, XGlyph } from '@abmex/ui-v2/Glyph';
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
        <SearchGlyph className="pointer-events-none absolute left-2 text-fg-muted" />
        <SearchField.Input placeholder={placeholder} className="pl-8 pr-8" />
        <SearchField.Button className="absolute right-0.5 size-7 px-0">
          <XGlyph className="size-3.5" />
        </SearchField.Button>
      </div>
    </SearchField>
  );
}
