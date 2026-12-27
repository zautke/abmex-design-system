import preview from '@abmex/storybook/preview';
import { expect, userEvent, waitFor, within } from 'storybook/test';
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
    variant: 'header',
    copyVisibility: 'hover',
    format: false,
    wrapControl: false,
    lineNumbersControl: false,
    unstyled: false,
  },
  argTypes: {
    language: { control: 'select', options: ['tsx', 'ts', 'css', 'json', 'bash', 'python', 'text'] },
    value: { control: 'text' },
    copyVisibility: { control: 'inline-radio', options: ['hover', 'always'] },
    variant: { control: 'inline-radio', options: ['header', 'floating'] },
    wrap: { control: 'boolean' },
    showLineNumbers: { control: 'boolean' },
    expanded: { control: 'boolean' },
    fileName: { control: 'text' },
    maxHeight: { control: 'text' },
    highlightLimit: { control: 'number' },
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

/** The look of the blog: no header, and icon controls over the code's top right corner on hover or focus. */
export const Floating = meta.story({ args: { variant: 'floating', wrapControl: true, lineNumbersControl: true } });

/** The same with the controls always shown (they get a row of their own) and a file name. */
export const FloatingAlwaysVisible = meta.story({ args: { variant: 'floating', fileName: 'Save.tsx', copyVisibility: 'always', wrapControl: true, lineNumbersControl: true } });

const response = JSON.stringify({
  id: 'req_01', model: 'example', url: `https://example.com/v1/items?cursor=${'0123456789abcdef'.repeat(8)}`,
  items: Array.from({ length: 12 }, (_, i) => ({ index: i, ok: true, tags: ['a', 'b'], empty: {} })),
}).replace('"req_01"', '12345678901234567890');

/**
 * A raw object: `format` indents it by white space only, so the 20-digit id reads exactly as it was sent. It is cut at
 * `maxHeight` until expanded, and copying copies the original text.
 */
export const JsonObject = meta.story({
  args: { language: 'json', value: response, format: true, maxHeight: '16rem', wrapControl: true, copyVisibility: 'always', variant: 'floating' },
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvasElement.querySelector('code')!.textContent).toContain('"id": 12345678901234567890,');
    const body = canvas.getByRole('group', { name: 'json code' });
    await expect(body.getBoundingClientRect().height).toBeLessThanOrEqual(256);
    const wrap = canvas.getByRole('button', { name: 'Wrap long lines' });
    await expect(wrap).toHaveAttribute('aria-pressed', 'true');
    await expect(body.scrollWidth).toBeLessThanOrEqual(body.clientWidth);
    await userEvent.click(wrap);
    await expect(wrap).toHaveAttribute('aria-pressed', 'false');
    await userEvent.click(canvas.getByRole('button', { name: 'Show all lines' }));
    await waitFor(() => expect(body.getBoundingClientRect().height).toBeGreaterThan(256));
  },
});

/** Containers of 320, 480, 768 and 1280 px: the names shorten, the controls keep their size, and the page never widens. */
export const ContainerWidths = meta.story({
  args: { language: 'json', value: response, format: true, maxHeight: '10rem', wrapControl: true, lineNumbersControl: true, copyVisibility: 'always', fileName: 'a-response-with-quite-a-long-file-name.json' },
  render: (args) => (
    <div>{['20rem', '30rem', '48rem', '80rem'].map((width) => <div key={width} style={{ width }}><CodeBlock {...args} /></div>)}</div>
  ),
  play: async ({ canvasElement }) => {
    for (const block of canvasElement.querySelectorAll<HTMLElement>('[data-slot="code-block"]')) {
      const box = block.getBoundingClientRect();
      for (const button of block.querySelectorAll('button')) await expect(button.getBoundingClientRect().right).toBeLessThanOrEqual(box.right);
      await expect(block.scrollWidth).toBeLessThanOrEqual(block.clientWidth);
    }
  },
});
