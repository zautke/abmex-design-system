import preview from '@abmex/storybook/preview';
import { SheetContent } from '../../contract/__tests__/parts/Sheet';
import { Button } from '../Button/Button';
import { Heading } from '../Heading/Heading';
import { Text } from '../Text/Text';
import { Sheet, SheetTrigger } from './Sheet';

// Sheet.Content renders only inside an open Sheet; open it with the button.
const meta = preview.meta({
  title: 'ABMEX/UI-v2/Sheet/SheetContent',
  component: SheetContent,
  args: { 'aria-label': 'Filters', role: 'dialog' },
  argTypes: { role: { control: 'inline-radio', options: ['dialog', 'alertdialog'] }, className: { control: false }, style: { control: false }, children: { control: false }, render: { control: false } },
  render: (args) => (
    <SheetTrigger>
      <Button variant="outline">Open filters</Button>
      <Sheet>
        <Sheet.Content {...args}>
          <Heading slot="title" size="lg">Filters</Heading>
          <Text tone="muted">Swipe down, press Escape or choose Done to close.</Text>
          <Button slot="close">Done</Button>
        </Sheet.Content>
      </Sheet>
    </SheetTrigger>
  ),
});

export const Default = meta.story({});
