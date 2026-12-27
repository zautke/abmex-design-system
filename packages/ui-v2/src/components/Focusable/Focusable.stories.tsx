import preview from '@abmex/storybook/preview';
import { Focusable as FocusableDocs } from '../../contract/__tests__/parts/Reexports';
import { Tooltip, TooltipTrigger } from '../Tooltip/Tooltip';
import { Focusable } from './index';

// Focusable renders no element: it makes its child (a native element with an interactive role)
// focusable, so a Tooltip can be attached to something that is not an ABMEX Button.
const meta = preview.meta({
  title: 'ABMEX/UI-v2/Focusable',
  component: FocusableDocs,
  args: { children: undefined, excludeFromTabOrder: false, isDisabled: false },
  argTypes: { children: { control: false }, autoFocus: { control: false } },
});

/** Tab to the status text, or hover it: the Tooltip opens although the trigger is a `<span>`. */
export const Default = meta.story({
  render: (args) => (
    <TooltipTrigger delay={300}>
      <Focusable {...args}>
        <span role="button" className="rounded-base underline decoration-dotted focus-visible:outline-solid focus-visible:outline-focus">
          Draft
        </span>
      </Focusable>
      <Tooltip>Only you can see this version</Tooltip>
    </TooltipTrigger>
  ),
});
