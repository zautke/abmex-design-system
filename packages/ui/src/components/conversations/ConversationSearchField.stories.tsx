import preview from '@abmex/storybook/preview';
import { fn } from 'storybook/test';
import { useEffect, useState } from 'react';
import { ConversationSearchField, type ConversationSearchFieldProps } from './ConversationSearchField';

function Harness({ value: initial, onChange, ...rest }: ConversationSearchFieldProps) {
  const [value, setValue] = useState(initial);
  useEffect(() => setValue(initial), [initial]);
  return (
    <div style={{ width: '18rem' }}>
      <ConversationSearchField
        {...rest}
        value={value}
        onChange={next => {
          onChange(next);
          setValue(next);
        }}
      />
    </div>
  );
}

const meta = preview.meta({
  title: 'ABMEX/UI/Conversations/ConversationSearchField',
  parameters: { docs: { subtitle: 'v1 (@abmex/ui), frozen; the current component is ABMEX/AI/Conversations/ConversationSearchField in @abmex/ai' } },
  component: ConversationSearchField,
  args: { value: '', onChange: fn() },
  argTypes: { value: { control: 'text' }, placeholder: { control: 'text' }, label: { control: 'text' } },
  render: args => <Harness {...args} />,
});

export const Default = meta.story({});

/** A query is entered; the clear button appears. */
export const WithQuery = meta.story({ args: { value: 'release notes' } });

export const CustomPlaceholder = meta.story({
  args: { placeholder: 'Filter by title…', label: 'Filter conversations' },
});
