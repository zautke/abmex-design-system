// @vitest-environment jsdom
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { useEffect } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expectAnatomy } from '../../contract/__tests__/anatomy';
import * as entry from './index';
import { MarkdownRenderer, type MarkdownFenceProps } from './index';
import { MarkdownRenderer as LightMarkdownRenderer } from './light';
import manifest from './MarkdownRenderer.manifest.json';

afterEach(cleanup);

const SOURCE = [
  '# Release notes',
  '',
  'Install with `pnpm add @abmex/ui-v2` and read [the docs](https://example.com/docs).',
  '',
  '```ts',
  'const a = 1;',
  '```',
  '',
  '| Part | Slot |',
  '|---|---|',
  '| Root | `markdown-renderer` |',
  '',
  '- [x] done',
  '- [ ] next',
].join('\n');

describe('MarkdownRenderer (compound on CodeBlock, Heading, Link)', () => {
  it('exports the component and its recipe; the package root does not re-export it (heavy dependencies behind its subpath)', () => {
    expect(Object.keys(entry).sort()).toEqual(['MarkdownRenderer', 'markdownRendererVariants']);
    const root = readFileSync(resolve(process.cwd(), 'packages/ui-v2/src/index.ts'), 'utf8');
    expect(root).not.toMatch(/components\/MarkdownRenderer/);
  });

  it('renders GFM with ABMEX components and no provider (CF-27, CCC-5)', () => {
    const { container } = render(<MarkdownRenderer content={SOURCE} />);
    expectAnatomy(container, manifest, { all: true });
    expect(screen.getByRole('heading', { level: 1, name: 'Release notes' }).classList).toContain('abmex-Heading');
    expect(container.querySelector('[data-slot="code-block"]')?.textContent).toContain('const a = 1;');
    expect(container.querySelector('pre pre')).toBeNull();
    expect(screen.getByRole('link', { name: 'the docs' }).classList).toContain('abmex-Link');
    expect(screen.getByRole('table')).toBeTruthy();
    expect(screen.getAllByRole('checkbox').map((box) => box.getAttribute('aria-label'))).toEqual(['Done', 'To do']);
    expect(container.querySelector('p code')?.textContent).toBe('pnpm add @abmex/ui-v2');
  });

  it('links open in a new tab; a script URL is sanitised; an allowed custom scheme reaches renderLink', () => {
    const renderLink = vi.fn(({ href, children }) => (href?.startsWith('vfs:') ? <a href={href} data-host="">{children}</a> : null));
    render(<MarkdownRenderer content={'[a](https://x.test) [b](javascript:alert(1)) [c](vfs:/notes/a.md)'} allowedUrlSchemes={['vfs:']} renderLink={renderLink} />);
    expect(screen.getByRole('link', { name: 'a' }).getAttribute('target')).toBe('_blank');
    expect(screen.queryByRole('link', { name: 'b' })?.getAttribute('href') ?? '').toBe('');
    expect(screen.getByRole('link', { name: 'c' }).getAttribute('href')).toBe('vfs:/notes/a.md');
    expect(screen.getByRole('link', { name: 'c' }).hasAttribute('data-host')).toBe(true);
  });

  it('keyboard: Tab reaches the link, then the code block copy button', async () => {
    const user = userEvent.setup();
    render(<MarkdownRenderer content={'[docs](https://x.test)\n\n```sh\npnpm i\n```'} />);
    await user.tab();
    expect(document.activeElement).toBe(screen.getByRole('link', { name: 'docs' }));
    await user.tab();
    expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Copy sh code' }));
  });

  it('components override an element renderer (react-markdown API passed through)', () => {
    render(<MarkdownRenderer content="Hello" components={{ p: ({ children }) => <p data-custom="">{children}</p> }} />);
    expect(screen.getByText('Hello').hasAttribute('data-custom')).toBe(true);
  });

  it('unstyled drops the element styles and reaches the composed components', () => {
    const { container } = render(<MarkdownRenderer content={SOURCE} unstyled />);
    for (const el of container.querySelectorAll('[data-slot]')) {
      expect([...el.classList].every((cls) => cls.startsWith('abmex-')), el.getAttribute('data-slot')!).toBe(true);
    }
  });

  it('fences render their language, once per value; every other language stays a CodeBlock', () => {
    const mounted = vi.fn();
    function Fence({ value, language }: MarkdownFenceProps) {
      useEffect(() => { mounted(); }, []);
      return <output>{`${language}:${value}`}</output>;
    }
    const fences = { mermaid: Fence };
    const content = '```mermaid\nA --> B\n```\n\n```constructor\nx\n```';
    const { container, rerender } = render(<MarkdownRenderer content={content} fences={fences} />);
    expect(screen.getByRole('status').textContent).toBe('mermaid:A --> B');
    expect(container.querySelectorAll('[data-slot="code-block"]')).toHaveLength(1);
    rerender(<MarkdownRenderer content={content} fences={fences} title="again" />);
    expect(mounted).toHaveBeenCalledTimes(1);
  });

  it('codeBlockProps reach the CodeBlock; the fence keeps its value and its full language name', () => {
    const { container } = render(<MarkdownRenderer content={'```c++\nint a;\n```'} codeBlockProps={{ wrap: false, copyVisibility: 'always' }} />);
    expect(container.querySelector('pre')!.style.whiteSpace).toBe('pre');
    expect(container.querySelector('[data-slot="code-block-language"]')!.textContent).toBe('c++');
    expect(container.querySelector('pre code')!.textContent).toBe('int a;');
  });

  it('linkRel sets the rel of links, noreferrer by default', () => {
    const { rerender } = render(<MarkdownRenderer content="[a](https://x.test)" />);
    expect(screen.getByRole('link').getAttribute('rel')).toBe('noreferrer');
    rerender(<MarkdownRenderer content="[a](https://x.test)" linkRel="noopener nofollow" />);
    expect(screen.getByRole('link').getAttribute('rel')).toBe('noopener nofollow');
  });

  it('remarkPlugins run beside GFM and rehypePlugins run after them', () => {
    const remark = () => (tree: any) => { tree.children.push({ type: 'paragraph', children: [{ type: 'text', value: 'from remark' }] }); };
    const rehype = () => (tree: any) => { tree.children.push({ type: 'element', tagName: 'p', properties: {}, children: [{ type: 'text', value: 'from rehype' }] }); };
    render(<MarkdownRenderer content={'| a |\n|---|\n| b |'} remarkPlugins={[remark]} rehypePlugins={[rehype]} />);
    screen.getByRole('table');
    screen.getByText('from remark');
    screen.getByText('from rehype');
  });

  it('the light entry renders the same markup on the light CodeBlock', () => {
    const { container } = render(<LightMarkdownRenderer content={SOURCE} />);
    expectAnatomy(container, manifest, { all: true });
    expect(container.querySelector('[data-slot="code-block"] pre code')!.textContent).toBe('const a = 1;');
    expect(container.querySelector('.token')).toBeNull();
  });
});
