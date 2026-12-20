import preview from '@abmex/storybook/preview';
import { fn } from 'storybook/test';
import { ListBoxItem } from '../../contract/__tests__/parts/ListBox';
import { ListBox } from './ListBox';

// ListBox.Item renders only inside a ListBox; the controls drive the first item.
const meta = preview.meta({
  title: 'ABMEX/UI-v2/ListBox/ListBoxItem',
  component: ListBoxItem,
  args: { id: 'ada', children: 'Ada Lovelace', textValue: 'Ada Lovelace', isDisabled: false, onAction: fn() },
  argTypes: { className: { control: false }, style: { control: false }, render: { control: false } },
  render: (args) => (
    <ListBox aria-label="People" selectionMode="single" className="max-w-64 border border-border rounded-base">
      <ListBox.Item {...args} />
      <ListBox.Item id="grace">Grace Hopper</ListBox.Item>
    </ListBox>
  ),
});

export const Default = meta.story({});
export const Disabled = meta.story({ args: { isDisabled: true } });
