import preview from '@abmex/storybook/preview';
import { expect, userEvent, waitFor, within } from 'storybook/test';
import { PrismLight } from 'react-syntax-highlighter';
import tsx from 'react-syntax-highlighter/dist/esm/languages/prism/tsx';
import { ExternalLinkGlyph } from '../Glyph/Glyph';
import { IconButton } from '../IconButton/IconButton';
import { CodeBlock } from './CodeBlock';
import { CodeBlock as LightCodeBlock } from './light';

PrismLight.registerLanguage('tsx', tsx);

const meta = preview.meta({
  title: 'ABMEX/UI-v2/CodeBlock',
  component: CodeBlock,
  args: {
    language: 'tsx',
    value: "import { Button } from '@abmex/ui-v2/Button';\n\nexport function Save({ onSave }: { onSave: () => void }) {\n  // Tokens only: the button follows the theme.\n  return <Button onPress={onSave}>Save</Button>;\n}",
    variant: 'floating',
    copyVisibility: 'hover',
    format: false,
    unstyled: false,
  },
  argTypes: {
    language: { control: 'select', options: ['tsx', 'ts', 'css', 'json', 'bash', 'python', 'text'] },
    value: { control: 'text' },
    copyVisibility: { control: 'inline-radio', options: ['hover', 'always'] },
    variant: { control: 'inline-radio', options: ['floating', 'header'] },
    children: { control: false },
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

/** Highlighted with theme tokens. The controls lie over the top right corner of the code; hover or focus inside shows them. */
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

/** A bar above the code with the language and the copy button; the other controls join it when asked for. */
export const Header = meta.story({ args: { variant: 'header', copyVisibility: 'always' } });
export const HeaderWithControls = meta.story({ args: { variant: 'header', copyVisibility: 'always', fileName: 'Save.tsx', wrapControl: true, lineNumbersControl: true } });

/** The controls always shown, on the row of a file name. Without one they get a row of their own. */
export const FloatingAlwaysVisible = meta.story({ args: { fileName: 'Save.tsx', copyVisibility: 'always' } });

const response = JSON.stringify({
  id: 'req_01', model: 'example', url: `https://example.com/v1/items?cursor=${'0123456789abcdef'.repeat(8)}`,
  items: Array.from({ length: 12 }, (_, i) => ({ index: i, ok: true, tags: ['a', 'b'], empty: {} })),
}).replace('"req_01"', '12345678901234567890');

/**
 * A raw object: `format` indents it by white space only, so the 20-digit id reads exactly as it was sent. It is cut at
 * `maxHeight` until expanded, and copying copies the original text.
 */
export const JsonObject = meta.story({
  args: { language: 'json', value: response, format: true, maxHeight: '16rem', copyVisibility: 'always' },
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
  args: { language: 'json', value: response, format: true, maxHeight: '10rem', copyVisibility: 'always', fileName: 'a-response-with-quite-a-long-file-name.json' },
  render: (args) => (
    <div>
      {['20rem', '30rem', '48rem', '80rem'].flatMap((width) => (['floating', 'header'] as const).map((variant) => (
        <div key={width + variant} style={{ width }}><CodeBlock {...args} variant={variant} wrapControl lineNumbersControl /></div>
      )))}
    </div>
  ),
  play: async ({ canvasElement }) => {
    for (const block of canvasElement.querySelectorAll<HTMLElement>('[data-slot="code-block"]')) {
      const box = block.getBoundingClientRect();
      for (const button of block.querySelectorAll('button')) await expect(button.getBoundingClientRect().right).toBeLessThanOrEqual(box.right);
      await expect(block.scrollWidth).toBeLessThanOrEqual(block.clientWidth);
    }
  },
});

/** In 320 px, with numbered lines that wrap: the text keeps clear of the numbers' column. */
export const Narrow = meta.story({
  args: { language: 'json', value: response, format: true, copyVisibility: 'always', defaultShowLineNumbers: true, maxHeight: '20rem' },
  render: (args) => <div className="w-80"><CodeBlock {...args} /></div>,
  play: async ({ canvasElement }) => {
    const block = canvasElement.querySelector<HTMLElement>('[data-slot="code-block"]')!;
    await expect(block.getBoundingClientRect().width).toBe(320);
    await expect(block.scrollWidth).toBeLessThanOrEqual(block.clientWidth);
    for (const button of block.querySelectorAll('button')) await expect(button.getBoundingClientRect().right).toBeLessThanOrEqual(block.getBoundingClientRect().right);
  },
});

/** The controls as children: your order, beside your own IconButton. */
export const OwnControls = meta.story({
  args: { copyVisibility: 'always' },
  render: (args) => (
    <CodeBlock {...args}>
      <IconButton size="sm" label="Open in editor" icon={<ExternalLinkGlyph />} />
      <CodeBlock.WrapToggle />
      <CodeBlock.CopyButton />
    </CodeBlock>
  ),
});
