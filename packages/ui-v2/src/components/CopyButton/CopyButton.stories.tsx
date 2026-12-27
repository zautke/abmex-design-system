import preview from '@abmex/storybook/preview';
import { fn } from 'storybook/test';
import { CopyButton } from './CopyButton';

const meta = preview.meta({
  title: 'ABMEX/UI-v2/CopyButton',
  component: CopyButton,
  args: { value: 'pnpm add @abmex/ui-v2', label: 'Copy', copiedLabel: 'Copied', resetAfter: 2000, insecureFallback: false, variant: 'outline', size: 'sm', unstyled: false, onCopyError: fn() },
  argTypes: { onCopy: { control: false }, variant: { control: 'inline-radio', options: ['solid', 'outline', 'ghost', 'danger'] }, size: { control: 'inline-radio', options: ['sm', 'md', 'lg'] }, className: { control: false }, style: { control: false } },
});

export const Default = meta.story({});

/** On a plain-HTTP origin there is no Clipboard API; `insecureFallback` lets the default copy work there. */
export const InsecureFallback = meta.story({ args: { insecureFallback: true } });

/** For a control bar: an icon that turns into a check mark, or a cross when the copy fails. The tooltip and the announcement carry the words. */
export const IconOnly = meta.story({ args: { iconOnly: true, label: 'Copy command', variant: 'ghost', onCopy: async () => {} } });
export const IconOnlyFailed = meta.story({ args: { iconOnly: true, label: 'Copy command', variant: 'ghost', onCopy: async () => { throw new Error('denied'); } } });
