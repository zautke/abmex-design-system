import preview from '@abmex/storybook/preview';
import { Header } from '../Header/Header';
import { ListBoxSection } from '../../contract/__tests__/parts/ListBox';
import { ListBox } from './ListBox';

// ListBox.Section renders only inside a ListBox; the controls drive the first section.
const meta = preview.meta({
  title: 'ABMEX/UI-v2/ListBox/ListBoxSection',
  component: ListBoxSection,
  args: { id: 'citrus', 'aria-label': 'Citrus' },
  argTypes: { className: { control: false }, style: { control: false }, children: { control: false }, items: { control: false } },
  render: (args) => (
    <ListBox aria-label="Fruit" className="max-w-64 border border-border rounded-base">
      <ListBox.Section {...args}>
        <Header>Citrus</Header>
        <ListBox.Item id="lemon">Lemon</ListBox.Item>
        <ListBox.Item id="lime">Lime</ListBox.Item>
      </ListBox.Section>
      <ListBox.Section id="orchard">
        <Header>Orchard</Header>
        <ListBox.Item id="apple">Apple</ListBox.Item>
      </ListBox.Section>
    </ListBox>
  ),
});

export const Default = meta.story({});
