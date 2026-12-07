import { useEffect, useState } from 'react';
import preview from '@abmex/storybook/preview';
import { fn } from 'storybook/test';
import { ThemeEditorButton, type ThemeEditorButtonProps } from './ThemeEditorButton';

// `isOpen` is the consumer's; the story toggles it on press.
function Toggle(args: ThemeEditorButtonProps) {
  const [open, setOpen] = useState(args.isOpen ?? false);
  useEffect(() => setOpen(args.isOpen ?? false), [args.isOpen]);
  return (
    <div style={{ color: 'var(--fg)' }}>
      <ThemeEditorButton
        {...args}
        isOpen={open}
        onPress={() => {
          setOpen(o => !o);
          args.onPress();
        }}
      />
    </div>
  );
}

const meta = preview.meta({
  title: 'ABMEX/Components/ThemeEditorButton',
  component: ThemeEditorButton,
  args: { isOpen: false, label: 'Toggle theme editor', onPress: fn() },
  argTypes: { isOpen: { control: 'boolean' } },
  render: args => <Toggle {...args} />,
});

export const Default = meta.story({});

export const Open = meta.story({ args: { isOpen: true } });

export const CustomLabel = meta.story({ args: { label: 'Edit colours' } });
