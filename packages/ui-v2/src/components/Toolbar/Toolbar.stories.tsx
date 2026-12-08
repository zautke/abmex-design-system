import preview from '@abmex/storybook/preview';
import { Button } from '../Button/Button';
import { Separator } from '../Separator/Separator';
import { Toolbar } from './Toolbar';

const meta = preview.meta({
  title: 'ABMEX/UI-v2/Toolbar',
  component: Toolbar,
  args: {"orientation": "horizontal", "aria-label": "Text formatting", "unstyled": false},
  argTypes: {
    className: { control: false },
    style: { control: false },
  },
  render: (args) => (
    <Toolbar {...args}>
      <Button variant="ghost" size="sm">Cut</Button>
      <Button variant="ghost" size="sm">Copy</Button>
      <Separator orientation={args.orientation === 'vertical' ? 'horizontal' : 'vertical'} />
      <Button variant="ghost" size="sm">Paste</Button>
    </Toolbar>
  ),
});

export const Default = meta.story({});
export const Unstyled = meta.story({ args: { unstyled: true } });
