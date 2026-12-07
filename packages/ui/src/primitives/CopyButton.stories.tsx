import preview from '@abmex/storybook/preview';
import { fn } from 'storybook/test';
import { CopyButton } from './CopyButton';

const meta = preview.meta({
  title: 'ABMEX/Components/CopyButton',
  component: CopyButton,
  // The clipboard is injected; the spy resolves so the confirmation shows without clipboard access.
  args: { value: 'pnpm add @abmex/ui', label: 'Copy', copiedLabel: 'Copied', iconOnly: false, resetMs: 2000, onCopy: fn(async () => {}) },
});

export const Default = meta.story({});

export const IconOnly = meta.story({ args: { iconOnly: true, label: 'Copy command' } });

export const LongConfirmation = meta.story({ args: { resetMs: 6000, copiedLabel: 'Copied to clipboard' } });

export const CopyFails = meta.story({ args: { onCopy: fn(async () => { throw new Error('Clipboard unavailable'); }) } });
