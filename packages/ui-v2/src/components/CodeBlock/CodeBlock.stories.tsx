import preview from '@abmex/storybook/preview';
import { CodeBlock } from './CodeBlock';

const meta = preview.meta({
  title: 'ABMEX/UI-v2/CodeBlock',
  component: CodeBlock,
  args: {
    language: 'tsx',
    value: "import { Button } from '@abmex/ui-v2/Button';\n\nexport function Save({ onSave }: { onSave: () => void }) {\n  // Tokens only: the button follows the theme.\n  return <Button onPress={onSave}>Save</Button>;\n}",
    unstyled: false,
  },
  argTypes: {
    language: { control: 'select', options: ['tsx', 'ts', 'css', 'json', 'bash', 'python', 'text'] },
    value: { control: 'text' },
    slotProps: { control: false },
  },
});

/** Highlighted with theme tokens; hover or focus inside shows the copy button. */
export const Default = meta.story({});

/** A long line wraps instead of scrolling. */
export const LongLine = meta.story({
  args: { language: 'bash', value: 'pnpm --filter @abmex/ui-v2 exec vitest run --reporter=verbose src/components/CodeBlock src/components/MarkdownRenderer --coverage' },
});
