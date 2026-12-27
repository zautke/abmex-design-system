// @vitest-environment jsdom
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expectAnatomy } from '../../contract/__tests__/anatomy';
import * as entry from './index';
import { CodeBlock } from './index';
import { CodeBlock as LightCodeBlock } from './light';
import { prismTokens } from './prismTokens';
import manifest from './CodeBlock.manifest.json';

afterEach(cleanup);

describe('CodeBlock (compound on CopyButton, Prism highlighting)', () => {
  it('exports the component and its recipe; the package root does not re-export it (heavy dependency behind its subpath)', () => {
    expect(Object.keys(entry).sort()).toEqual(['CodeBlock', 'codeBlockVariants']);
    const root = readFileSync(resolve(process.cwd(), 'packages/ui-v2/src/index.ts'), 'utf8');
    expect(root).not.toMatch(/components\/CodeBlock/);
  });

  it('renders every part with no provider, highlights tokens, and shows the language (CF-02, CF-27)', () => {
    const { container } = render(<CodeBlock language="ts" value={'const a = 1; // one'} />);
    expectAnatomy(container, manifest, { all: true });
    expect(screen.getByText('ts').getAttribute('data-slot')).toBe('code-block-language');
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
    render(<CodeBlock value="hello" />);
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
    const { container } = render(<CodeBlock value="x" slotProps={{ body: { className: 'p-2', title: 'code' }, header: { 'aria-hidden': false } }} />);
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
    expect(container.querySelector('[data-slot="code-block-copy"]')!.classList).toContain('opacity-0');
    expect(container.querySelector('pre')!.hasAttribute('tabindex')).toBe(false);
    expect(container.querySelector('.react-syntax-highlighter-line-number')).toBeNull();
  });

  it('copyVisibility="always" shows the copy button without hover', () => {
    const { container } = render(<CodeBlock value="x" copyVisibility="always" />);
    expect(container.querySelector('[data-slot="code-block-copy"]')!.classList).not.toContain('opacity-0');
  });

  it('wrap={false} keeps lines whole in a scroll box the keyboard reaches, and Tab leaves it', async () => {
    const user = userEvent.setup();
    const { container } = render(<><CodeBlock language="sh" value="pnpm i" wrap={false} /><button>After</button></>);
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
    const { container, rerender } = render(<CodeBlock language="mine" value="const a = 1;" />);
    expect(container.querySelector('pre code .token')).toBeNull();
    rerender(<CodeBlock language="mine" value="const a = 1;" languageAliases={{ mine: 'ts' }} />);
    expect(container.querySelector('pre code .token')).not.toBeNull();
    screen.getByText('mine');
    rerender(<CodeBlock language="c++" value="return 1;" />);
    expect(container.querySelector('pre code .token')).not.toBeNull();
    rerender(<CodeBlock language="constructor" value="x" languageAliases={{}} />);
    expect(code(container).textContent).toBe('x');
  });

  it('the light entry shows plain code until it gets a highlighter, and never imports the full build', async () => {
    const { container, rerender } = render(<LightCodeBlock language="ts" value="const a = 1;" wrap={false} />);
    expectAnatomy(container, manifest, { all: true });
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
