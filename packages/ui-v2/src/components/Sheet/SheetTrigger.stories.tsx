import preview from '@abmex/storybook/preview';
import { fn } from 'storybook/test';
import { SheetTrigger as SheetTriggerDocs } from '../../contract/__tests__/parts/Sheet';
import { Button } from '../Button/Button';
import { Heading } from '../Heading/Heading';
import { Sheet, SheetTrigger } from './Sheet';

// SheetTrigger pairs the Button with the Sheet; the controls drive its open state.
const meta = preview.meta({
  title: 'ABMEX/UI-v2/Sheet/SheetTrigger',
  component: SheetTriggerDocs,
  // `children` (the trigger and its overlay) is required; the render writes them out.
  args: { children: undefined, defaultOpen: false, onOpenChange: fn() },
  argTypes: { isOpen: { control: 'boolean' }, children: { control: false } },
  render: (args) => (
    <SheetTrigger {...args}>
      <Button variant="outline">Open filters</Button>
      <Sheet>
        <Sheet.Content aria-label="Filters">
          <Heading slot="title" size="lg">Filters</Heading>
          <Button slot="close">Done</Button>
        </Sheet.Content>
      </Sheet>
    </SheetTrigger>
  ),
});

export const Default = meta.story({});
