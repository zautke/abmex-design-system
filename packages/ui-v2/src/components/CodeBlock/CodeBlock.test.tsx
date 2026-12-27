// @vitest-environment jsdom
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { OrphanPartError } from '../../contract/contract';
import { expectAnatomy } from '../../contract/__tests__/anatomy';
import * as entry from './index';
import { CodeBlock } from './index';
import { CodeBlock as LightCodeBlock } from './light';
import { formatJson } from './formatJson';
import { prismTokens } from './prismTokens';
import manifest from './CodeBlock.manifest.json';

afterEach(cleanup);

/** What renders when no new option is set. */
const DEFAULT_PARTS = new Set(['code-block', 'code-block-controls', 'code-block-copy-button', 'code-block-line-numbers-toggle', 'code-block-wrap-toggle', 'code-block-body']);
const HEADER_PARTS = new Set(['code-block', 'code-block-header', 'code-block-language', 'code-block-copy-button', 'code-block-body']);

describe('CodeBlock (compound on CopyButton, Prism highlighting)', () => {
  it('exports the component and its recipe; the package root does not re-export it (heavy dependency behind its subpath)', () => {
    expect(Object.keys(entry).sort()).toEqual(['CodeBlock', 'codeBlockVariants']);
    const root = readFileSync(resolve(process.cwd(), 'packages/ui-v2/src/index.ts'), 'utf8');
    expect(root).not.toMatch(/components\/CodeBlock/);
  });

  it('renders every part with no provider, highlights tokens, and shows the language (CF-02, CF-27)', () => {
    expect(expectAnatomy(render(<CodeBlock language="ts" value={'const a = 1; // one'} />).container, manifest)).toEqual(DEFAULT_PARTS);
    cleanup();
    expect(expectAnatomy(render(<CodeBlock variant="header" language="ts" value="x" />).container, manifest)).toEqual(HEADER_PARTS);
    expect(screen.getByText('ts').getAttribute('data-slot')).toBe('code-block-language');
    cleanup();
    const { container } = render(<CodeBlock language="ts" value={'const a = 1; // one'} />);
    expect(container.querySelector('pre code')?.textContent).toBe('const a = 1; // one');
    // Inline-style mode: the keyword's colour is the --primary token.
    expect(container.querySelector<HTMLElement>('pre code .token')?.style.color).toBe('var(--primary)');
    expect(container.querySelector<HTMLElement>('pre code')?.style.whiteSpace).toBe('pre-wrap');
  });

  it('every highlight colour is a theme token, never a literal (CF-10)', () => {
    for (const style of Object.values(prismTokens)) {
      for (const [key, value] of Object.entries(style)) {
        if (/color|background/i.test(key) && typeof value === 'string') expect(value, key).toMatch(/^(var\(--[\w-]+\)|transparent)$/);
      }
    }
  });

  it('text is never drawn in --warning, a fill the contrast gate exempts as text; strings use --code-string', () => {
    expect(JSON.stringify(prismTokens)).not.toContain('var(--warning)');
    const { container } = render(<CodeBlock language="ts" value={"'one'"} />);
    expect(container.querySelector<HTMLElement>('pre code .token')?.style.color).toBe('var(--code-string)');
  });

  it('an empty language is plain text', () => {
    render(<CodeBlock variant="header" value="hello" />);
    screen.getByText('text');
  });

  it('keyboard: Tab reaches the copy button, Enter copies through the onCopy seam in slotProps.copy', async () => {
    const user = userEvent.setup();
    const onCopy = vi.fn(async () => {});
    render(<CodeBlock language="sh" value="pnpm i" slotProps={{ copy: { onCopy } }} />);
    await user.tab();
    expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Copy sh code' }));
    await user.keyboard('{Enter}');
    expect(onCopy).toHaveBeenCalledWith('pnpm i');
  });

  it('slotProps merge per OD-2: consumer wins, className merges with the consumer winning conflicts', () => {
    const { container } = render(<CodeBlock variant="header" value="x" slotProps={{ body: { className: 'p-2', title: 'code' }, header: { 'aria-hidden': false } }} />);
    const body = container.querySelector('[data-slot="code-block-body"]')!;
    expect(body.getAttribute('title')).toBe('code');
    expect(body.classList).toContain('p-2');
    expect(body.classList).not.toContain('p-4');
    expect(body.classList).toContain('abmex-CodeBlock-Body');
  });

  it('unstyled drops ABMEX token classes on every part, the CopyButton included', () => {
    const { container } = render(<CodeBlock value="x" unstyled />);
    for (const el of container.querySelectorAll('[data-slot]')) {
      expect([...el.classList].every((cls) => cls.startsWith('abmex-')), el.getAttribute('data-slot')!).toBe(true);
    }
  });

  const code = (container: HTMLElement) => container.querySelector<HTMLElement>('pre code')!;

  it('options left out change nothing: copy on hover, wrapped, no line numbers, no extra tab stop', () => {
    const { container } = render(<CodeBlock language="ts" value="const a = 1;" />);
    expect(container.querySelector('[data-slot="code-block-controls"]')!.classList).toContain('opacity-0');
    expect(container.querySelector('pre')!.hasAttribute('tabindex')).toBe(false);
    expect(container.querySelector('.react-syntax-highlighter-line-number')).toBeNull();
  });

  it('copyVisibility="always" shows the copy button without hover', () => {
    const { container } = render(<CodeBlock value="x" copyVisibility="always" />);
    expect(container.querySelector('[data-slot="code-block-controls"]')!.classList).not.toContain('opacity-0');
  });

  it('wrap={false} keeps lines whole in a scroll box the keyboard reaches, and Tab leaves it', async () => {
    const user = userEvent.setup();
    const { container } = render(<><CodeBlock variant="header" language="sh" value="pnpm i" wrap={false} /><button>After</button></>);
    const pre = container.querySelector('pre')!;
    expect([pre.style.whiteSpace, pre.style.overflowX, code(container).style.whiteSpace]).toEqual(['pre', 'auto', 'pre']);
    await user.tab();
    await user.tab();
    expect(document.activeElement).toBe(pre);
    await user.tab();
    expect(document.activeElement).toBe(screen.getByRole('button', { name: 'After' }));
  });

  it('showLineNumbers numbers the lines', () => {
    const { container } = render(<CodeBlock language="ts" value={'a;\nb;'} showLineNumbers />);
    expect([...container.querySelectorAll('.react-syntax-highlighter-line-number')].map((n) => n.textContent)).toEqual(['1', '2']);
    const { color, fontStyle } = container.querySelector<HTMLElement>('.react-syntax-highlighter-line-number')!.style;
    expect([color, fontStyle]).toEqual(['var(--fg-muted)', 'normal']);
  });

  it('languageAliases highlight under another name and keep the label; C++ needs none; an inherited key is no alias', () => {
    const { container, rerender } = render(<CodeBlock variant="header" language="mine" value="const a = 1;" />);
    expect(container.querySelector('pre code .token')).toBeNull();
    rerender(<CodeBlock variant="header" language="mine" value="const a = 1;" languageAliases={{ mine: 'ts' }} />);
    expect(container.querySelector('pre code .token')).not.toBeNull();
    screen.getByText('mine');
    rerender(<CodeBlock language="c++" value="return 1;" />);
    expect(container.querySelector('pre code .token')).not.toBeNull();
    rerender(<CodeBlock language="constructor" value="x" languageAliases={{}} />);
    expect(code(container).textContent).toBe('x');
  });

  it('the light entry shows plain code until it gets a highlighter, and never imports the full build', async () => {
    const { container, rerender } = render(<LightCodeBlock language="ts" value="const a = 1;" wrap={false} />);
    // Without a highlighter there is nothing to number.
    expect(expectAnatomy(container, manifest)).toEqual(new Set([...DEFAULT_PARTS].filter((part) => part !== 'code-block-line-numbers-toggle')));
    expect(code(container).textContent).toBe('const a = 1;');
    expect(container.querySelector('.token')).toBeNull();
    expect(container.querySelector('pre')!.tabIndex).toBe(0);
    const { PrismLight } = await import('react-syntax-highlighter');
    PrismLight.registerLanguage('typescript', (await import('react-syntax-highlighter/dist/esm/languages/prism/typescript')).default);
    rerender(<LightCodeBlock language="typescript" value="const a = 1;" highlighter={PrismLight} />);
    expect(container.querySelector('.token')).not.toBeNull();
    for (const file of ['light/index.ts', 'useCodeBlock.tsx']) {
      expect(readFileSync(resolve(process.cwd(), 'packages/ui-v2/src/components/CodeBlock', file), 'utf8')).not.toMatch(/from 'react-syntax-highlighter/);
    }
  });
});

describe('formatJson: white space is the only thing that changes', () => {
  const bare = (text: string) => (text.match(/"[^"\\]*(?:\\.[^"\\]*)*"|\S/g) ?? []).join('');
  it.each([
    ['a 20-digit integer', '{"id":12345678901234567890}', '{\n  "id": 12345678901234567890\n}'],
    ['duplicate keys', '{"a":1,"a":2}', '{\n  "a": 1,\n  "a": 2\n}'],
    ['1.0 and exponents', '[1.0,1E+2,-0]', '[\n  1.0,\n  1E+2,\n  -0\n]'],
    ['escapes and structure inside strings', String.raw`{"k":"a\u00e9 \" {,}: [ \\"}`, '{\n  "k": ' + String.raw`"a\u00e9 \" {,}: [ \\"` + '\n}'],
    ['empty containers', '{"a":{},"b":[ ]}', '{\n  "a": {},\n  "b": []\n}'],
    ['nesting', '[[1],{"a":[true,null]}]', '[\n  [\n    1\n  ],\n  {\n    "a": [\n      true,\n      null\n    ]\n  }\n]'],
    ['a bare value', ' "x" ', '"x"'],
  ])('%s', (_name, text, expected) => {
    expect(formatJson(text)).toBe(expected);
    expect(bare(formatJson(text))).toBe(bare(text));
    expect(formatJson(expected)).toBe(expected);
  });
  it('negative: text that is not valid JSON comes back unchanged', () => {
    for (const text of ['{"a":1,}', "{'a':1}", '{"a":1} trailing', '', 'NaN']) expect(formatJson(text)).toBe(text);
  });
  it('a string of a million characters', () => {
    const text = JSON.stringify({ body: 'a\\n"'.repeat(250_000) });
    expect(formatJson(text)).toBe(`{\n  "body": ${text.slice(8, -1)}\n}`);
  });
});

describe('CodeBlock controls', () => {
  const pre = () => document.querySelector('pre')!;
  /** jsdom lays nothing out: a body whose content is `content` tall, cut to 100 when it has a max height. */
  const layout = (content: number) => {
    vi.spyOn(HTMLElement.prototype, 'scrollHeight', 'get').mockReturnValue(content);
    vi.spyOn(HTMLElement.prototype, 'clientHeight', 'get').mockImplementation(function (this: HTMLElement) { return this.style.maxHeight ? Math.min(100, content) : content; });
  };
  afterEach(() => { vi.restoreAllMocks(); });

  it('format shows indented JSON and copies the value as given', async () => {
    const user = userEvent.setup();
    const onCopy = vi.fn(async () => {});
    const value = '{"id":12345678901234567890}';
    const { container, rerender } = render(<CodeBlock language="json" value={value} format slotProps={{ copy: { onCopy } }} />);
    expect(container.querySelector('code')!.textContent).toBe('{\n  "id": 12345678901234567890\n}');
    await user.click(screen.getByRole('button', { name: 'Copy json code' }));
    expect(onCopy).toHaveBeenCalledWith(value);
    rerender(<CodeBlock language="ts" value={value} format />);
    expect(container.querySelector('code')!.textContent).toBe(value);
  });

  it('wrap control: an icon button with a name and a pressed state; keyboard toggles it; controlled can refuse', async () => {
    const user = userEvent.setup();
    const onWrapChange = vi.fn();
    const { rerender } = render(<CodeBlock variant="header" value="x" wrapControl onWrapChange={onWrapChange} />);
    const button = screen.getByRole('button', { name: 'Wrap long lines' });
    expect(button.textContent).toBe('');
    expect(button.getAttribute('aria-pressed')).toBe('true');
    await user.tab();
    expect(document.activeElement).toBe(button);
    expect((await screen.findByRole('tooltip')).textContent).toBe('Wrap long lines');
    await user.keyboard(' ');
    expect(onWrapChange).toHaveBeenCalledWith(false);
    expect([button.getAttribute('aria-pressed'), pre().style.whiteSpace]).toEqual(['false', 'pre']);
    rerender(<CodeBlock variant="header" value="x" wrapControl wrap onWrapChange={onWrapChange} />);
    await user.keyboard(' ');
    expect(button.getAttribute('aria-pressed')).toBe('true');
  });

  it('line-number control', async () => {
    const user = userEvent.setup();
    const { container } = render(<CodeBlock language="ts" value={'a;\nb;'} lineNumbersControl />);
    const numbers = () => container.querySelectorAll('.react-syntax-highlighter-line-number').length;
    expect(numbers()).toBe(0);
    const toggle = screen.getByRole('button', { name: 'Line numbers' });
    await user.click(toggle);
    expect([numbers(), toggle.getAttribute('aria-pressed')]).toEqual([2, 'true']);
    // The numbers stay until their column has closed (at once here: jsdom runs no transition).
    await user.click(toggle);
    await waitFor(() => expect(numbers()).toBe(0));
  });

  it('maxHeight cuts taller code in a named box the keyboard reaches; expand removes the cut', async () => {
    layout(500);
    const user = userEvent.setup();
    const onExpandedChange = vi.fn();
    render(<CodeBlock language="json" value="{}" maxHeight="20rem" onExpandedChange={onExpandedChange} />);
    const body = screen.getByRole('group', { name: 'json code' });
    expect([body.style.maxHeight, body.style.overflow, body.tabIndex]).toEqual(['20rem', 'auto', 0]);
    const expand = screen.getByRole('button', { name: 'Show all lines' });
    expect(expand.getAttribute('aria-expanded')).toBe('false');
    await user.click(expand);
    expect(onExpandedChange).toHaveBeenCalledWith(true);
    expect(expand.getAttribute('aria-expanded')).toBe('true');
    expect([body.style.maxHeight, body.hasAttribute('tabindex')]).toEqual(['', false]);
    await user.click(expand);
    expect(body.style.maxHeight).toBe('20rem');
  });

  it('code that fits is not cut and has no expand button, expanded or not', () => {
    layout(80);
    render(<><CodeBlock value="x" maxHeight="20rem" /><CodeBlock value="x" maxHeight="20rem" defaultExpanded /></>);
    expect(screen.queryByRole('button', { name: 'Show all lines' })).toBeNull();
    expect(screen.queryByRole('group')).toBeNull();
  });

  it('floating: every control is an icon, the language is not shown, a file name is', () => {
    layout(500);
    const { container } = render(<CodeBlock variant="floating" fileName="a.json" language="json" value="{}" maxHeight="20rem" />);
    expect([...expectAnatomy(container, manifest)].sort()).toEqual(manifest.parts.filter((part) => part !== 'code-block-language').sort());
    expect(screen.getAllByRole('button').map((b) => b.getAttribute('aria-label') ?? b.textContent)).toEqual(['Copy json code', 'Line numbers', 'Wrap long lines', 'Show all lines']);
    expect(screen.getByText('a.json').getAttribute('data-slot')).toBe('code-block-file-name');
    cleanup();
    const bare = render(<CodeBlock variant="floating" value="x" />);
    expect(bare.container.querySelector('[data-slot="code-block-header"]')).toBeNull();
  });

  it('children place the controls; a control outside a CodeBlock throws OrphanPartError', () => {
    render(<CodeBlock value="x"><button>Mine</button><CodeBlock.WrapToggle label="Wrap" /><CodeBlock.CopyButton aria-label="Copy it" /></CodeBlock>);
    expect(screen.getAllByRole('button').map((b) => b.getAttribute('aria-label') ?? b.textContent)).toEqual(['Mine', 'Wrap', 'Copy it']);
    cleanup();
    const quiet = vi.spyOn(console, 'error').mockImplementation(() => {});
    for (const Part of [CodeBlock.CopyButton, CodeBlock.LineNumbersToggle, CodeBlock.WrapToggle, CodeBlock.ExpandToggle]) expect(() => render(<Part />)).toThrow(OrphanPartError);
    quiet.mockRestore();
  });

  it('copy gives the exact value, whatever the view shows', async () => {
    const user = userEvent.setup();
    const onCopy = vi.fn(async () => {});
    const value = '{"a": 1.0,\t"a":12345678901234567890}\n';
    render(<CodeBlock language="json" format showLineNumbers value={value} slotProps={{ copy: { onCopy } }} />);
    await user.click(screen.getByRole('button', { name: 'Copy json code' }));
    expect(onCopy).toHaveBeenCalledWith(value);
  });

  it('highlightLimit: longer code is shown whole, without colours', () => {
    const { container } = render(<CodeBlock language="ts" value="const a = 1;" highlightLimit={5} />);
    expect(container.querySelector('.token')).toBeNull();
    expect(container.querySelector('code')!.textContent).toBe('const a = 1;');
  });

  it('unstyled reaches the controls', () => {
    layout(500);
    const { container } = render(<CodeBlock unstyled variant="floating" fileName="a" value="x" maxHeight="20rem" wrapControl lineNumbersControl />);
    for (const el of container.querySelectorAll('[data-slot]')) expect([...el.classList].filter((cls) => !cls.startsWith('abmex-')), el.getAttribute('data-slot')!).toEqual([]);
  });
});
