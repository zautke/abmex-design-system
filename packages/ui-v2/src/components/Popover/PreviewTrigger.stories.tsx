import preview from '@abmex/storybook/preview';
import { fn } from 'storybook/test';
import { PreviewTrigger as PreviewTriggerDocs } from '../../contract/__tests__/parts/Popover';
import { Button } from '../Button/Button';
import { Link } from '../Link/Link';
import { PreviewTrigger } from './index';
import { Popover } from './Popover';

// PreviewTrigger pairs a Link (or Button) with a Popover that opens on hover, focus or long press.
const meta = preview.meta({
  title: 'ABMEX/UI-v2/Popover/PreviewTrigger',
  component: PreviewTriggerDocs,
  // `children` (the trigger and its overlay) is required; the render writes them out.
  args: { children: undefined, delay: 600, closeDelay: 200, isDisabled: false, onOpenChange: fn() },
  argTypes: {
    delay: { control: { type: 'number', min: 0, max: 2000, step: 100 } },
    closeDelay: { control: { type: 'number', min: 0, max: 2000, step: 100 } },
    isOpen: { control: 'boolean' },
    children: { control: false },
  },
  render: (args) => (
    <p className="max-w-96">
      Reviewed by{' '}
      <PreviewTrigger {...args}>
        <Link href="#ada">@ada</Link>
        <Popover className="max-w-64">
          <div className="flex flex-col gap-2">
            <strong>Ada Lovelace</strong>
            <span>Writes the first programs for the Analytical Engine.</span>
            <Button size="sm" variant="outline">Follow</Button>
          </div>
        </Popover>
      </PreviewTrigger>
      {' '}before release.
    </p>
  ),
});

export const Default = meta.story({});
