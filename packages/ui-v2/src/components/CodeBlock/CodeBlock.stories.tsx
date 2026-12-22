import preview from '@abmex/storybook/preview';
import { PrismLight } from 'react-syntax-highlighter';
import tsx from 'react-syntax-highlighter/dist/esm/languages/prism/tsx';
import { CodeBlock } from './CodeBlock';
import { CodeBlock as LightCodeBlock } from './light';

PrismLight.registerLanguage('tsx', tsx);

const meta = preview.meta({
  title: 'ABMEX/UI-v2/CodeBlock',
  component: CodeBlock,
  args: {
    language: 'tsx',
    value: "import { Button } from '@abmex/ui-v2/Button';\n\nexport function Save({ onSave }: { onSave: () => void }) {\n  // Tokens only: the button follows the theme.\n  return <Button onPress={onSave}>Save</Button>;\n}",
    copyVisibility: 'hover',
    wrap: true,
    showLineNumbers: false,
    unstyled: false,
  },
  argTypes: {
    language: { control: 'select', options: ['tsx', 'ts', 'css', 'json', 'bash', 'python', 'text'] },
    value: { control: 'text' },
    copyVisibility: { control: 'inline-radio', options: ['hover', 'always'] },
    languageAliases: { control: 'object' },
    highlighter: { control: false },
    slotProps: { control: false },
  },
});

/** Highlighted with theme tokens; hover or focus inside shows the copy button. */
export const Default = meta.story({});

/** A long line wraps instead of scrolling. */
export const LongLine = meta.story({
  args: { language: 'bash', value: 'pnpm --filter @abmex/ui-v2 exec vitest run --reporter=verbose src/components/CodeBlock src/components/MarkdownRenderer --coverage' },
});

/** `wrap={false}` keeps a long line whole; the code scrolls sideways and is a tab stop. */
export const ScrollingLine = meta.story({ args: { ...LongLine.input.args, wrap: false } });

/** The copy button without hover, for touch screens. */
export const CopyAlwaysVisible = meta.story({ args: { copyVisibility: 'always' } });

export const LineNumbers = meta.story({ args: { showLineNumbers: true } });

/** A fence name Prism does not know, mapped to one it does; the header keeps the name given. */
export const LanguageAlias = meta.story({ args: { language: 'zsh', value: 'for f in *.md; do echo "$f"; done', languageAliases: { zsh: 'bash' } } });

/** `@abmex/ui-v2/CodeBlock/light` bundles no highlighter: plain code until it gets one. */
export const LightEntry = meta.story({ render: (args) => <LightCodeBlock {...args} /> });

/** The light entry with `highlighter`: `PrismLight` and only the languages the app registers. */
export const LightWithHighlighter = meta.story({ args: { highlighter: PrismLight }, render: (args) => <LightCodeBlock {...args} /> });
