import preview from '@abmex/storybook/preview';
import { Input } from '../Input/Input';
import { Button } from '../Button/Button';
import { Group } from './Group';

const meta = preview.meta({
  title: 'ABMEX/UI-v2/Group',
  component: Group,
  args: {"aria-label": "Search", "unstyled": false},
  argTypes: {
    className: { control: false },
    style: { control: false },
  },
  render: (args) => (
    <Group {...args}>
      <Input aria-label="Query" className="border-0" />
      <Button variant="ghost" size="sm">Go</Button>
    </Group>
  ),
});

export const Default = meta.story({});
export const Unstyled = meta.story({ args: { unstyled: true } });
