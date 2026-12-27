import preview from '@abmex/storybook/preview';
import { useState } from 'react';
import { fn } from 'storybook/test';
import { Text } from '../../components/Text';
import { useClipboard, type ClipboardProps } from '.';

interface UseClipboardDemoProps extends Pick<ClipboardProps, 'isDisabled' | 'onCopy' | 'onCut' | 'onPaste'> {
  /** The text the box puts on the clipboard. */
  text?: string;
}

/** Calls useClipboard on a focusable box: copy puts `text` on the clipboard, paste shows what was pasted. */
function UseClipboardDemo({ text = '', onCopy, onPaste, ...options }: UseClipboardDemoProps) {
  const [last, setLast] = useState('nothing yet');
  const { clipboardProps } = useClipboard({
    ...options,
    getItems: () => [{ 'text/plain': text }],
    onCopy: () => { setLast(`copied "${text}"`); onCopy?.(); },
    onPaste: async (items) => {
      const pasted = await Promise.all(items.map((item) => (item.kind === 'text' && item.types.has('text/plain') ? item.getText('text/plain') : '')));
      setLast(`pasted "${pasted.join('')}"`);
      onPaste?.(items);
    },
  });
  return (
    <div className="flex flex-col items-start gap-2">
      <div {...clipboardProps} role="textbox" aria-readonly tabIndex={0} aria-label="Clipboard target" className="rounded-base border border-border bg-surface-2 px-4 py-2 text-fg">
        Focus me, then copy (⌘C or Ctrl+C) or paste
      </div>
      <Text as="output" tone="muted" className="font-mono text-sm">{last}</Text>
    </div>
  );
}

const meta = preview.meta({
  title: 'ABMEX/UI-v2/Hooks/useClipboard',
  component: UseClipboardDemo,
  args: { text: 'Hello from ABMEX', isDisabled: false, onCopy: fn(), onCut: fn(), onPaste: fn() },
  parameters: {
    docs: {
      description: {
        component:
          '`useClipboard` adds copy, cut and paste to any focusable element, with the same typed items as drag and drop. [React Aria: useClipboard](https://react-aria.adobe.com/useClipboard)',
      },
    },
  },
});

export const Default = meta.story({});
