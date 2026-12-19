import preview from '@abmex/storybook/preview';
import { fn } from 'storybook/test';
import { Pressable as PressableDocs } from '../../contract/__tests__/parts/Reexports';
import { Dialog, DialogTrigger } from '../Dialog/Dialog';
import { Popover } from '../Popover/Popover';
import { Pressable } from './index';

// Pressable renders no element: it gives its child (a native element with an interactive role)
// React Aria's press behaviour, so it can open a Popover or Menu without being an ABMEX Button.
const meta = preview.meta({
  title: 'ABMEX/UI-v2/Pressable',
  component: PressableDocs,
  args: { children: undefined, isDisabled: false, onPress: fn() },
  argTypes: { children: { control: false } },
});

/** Press the text, with a pointer or with Enter or Space: it opens the Popover. */
export const Default = meta.story({
  render: (args) => (
    <DialogTrigger>
      <Pressable {...args}>
        <span role="button" className="cursor-pointer rounded-base underline decoration-dotted focus-visible:outline-solid focus-visible:outline-focus">
          Storage: 82% used
        </span>
      </Pressable>
      <Popover placement="bottom start">
        <Dialog aria-label="Storage" className="max-w-64">
          41 GB of 50 GB used. Archived projects count toward the limit.
        </Dialog>
      </Popover>
    </DialogTrigger>
  ),
});
