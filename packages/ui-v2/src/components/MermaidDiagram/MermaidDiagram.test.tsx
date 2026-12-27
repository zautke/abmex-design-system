// @vitest-environment jsdom
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, render, screen, waitFor } from '@testing-library/react';
import * as entry from './index';
import { MermaidDiagram } from './index';
import manifest from './MermaidDiagram.manifest.json';

const mermaid = vi.hoisted(() => ({ initialize: vi.fn(), parse: vi.fn(), render: vi.fn() }));
vi.mock('mermaid', () => ({ default: mermaid }));

beforeEach(() => {
  vi.clearAllMocks();
  mermaid.parse.mockImplementation(async (text: string) => { if (text.includes('bad')) throw new Error('Parse error'); });
  mermaid.render.mockImplementation(async (id: string, text: string) => ({ svg: `<svg id="${id}"><title>${text}</title></svg>` }));
});
afterEach(() => { cleanup(); document.documentElement.removeAttribute('data-mode'); });

const drawn = () => screen.findByRole('img');
const themes = () => mermaid.initialize.mock.calls.map(([config]) => config.theme);

describe('MermaidDiagram', () => {
  it('exports the component and its recipe behind its own subpath only', () => {
    expect(Object.keys(entry).sort()).toEqual(['MermaidDiagram', 'mermaidDiagramVariants']);
    expect(readFileSync(resolve(process.cwd(), 'packages/ui-v2/src/index.ts'), 'utf8')).not.toMatch(/components\/MermaidDiagram/);
  });

  it('shows the source, then the drawing named by label and described by the source (every part, CF-02)', async () => {
    const { container } = render(<MermaidDiagram value="graph A" label="Flow" caption="The flow" />);
    const seen = new Set([...container.querySelectorAll('[data-slot]')].map((el) => el.getAttribute('data-slot')));
    expect(screen.getByText('graph A').tagName).toBe('CODE');
    const image = await drawn();
    for (const el of container.querySelectorAll('[data-slot]')) seen.add(el.getAttribute('data-slot'));
    expect([...seen].sort()).toEqual([...manifest.parts].sort());
    expect(image.getAttribute('aria-label')).toBe('Flow');
    expect(document.getElementById(image.getAttribute('aria-describedby')!)!.textContent).toBe('graph A');
    expect(image.tagName.toLowerCase()).toBe('svg');
    screen.getByText('The flow');
  });

  it('keeps the name, description and role mermaid wrote from accTitle and accDescr', async () => {
    mermaid.render.mockResolvedValue({ svg: '<svg role="graphics-document" aria-labelledby="t" aria-describedby="d"><title id="t">Own title</title><desc id="d">Own text</desc></svg>' });
    render(<MermaidDiagram value="graph A" label="Flow" />);
    const svg = await screen.findByRole('graphics-document');
    expect([svg.getAttribute('aria-label'), svg.getAttribute('aria-describedby')]).toEqual([null, 'd']);
  });

  it('is strict by default; loose is opt-in', async () => {
    const { rerender } = render(<MermaidDiagram value="graph A" />);
    await drawn();
    expect(mermaid.initialize).toHaveBeenLastCalledWith(expect.objectContaining({ securityLevel: 'strict', startOnLoad: false }));
    rerender(<MermaidDiagram value="graph A" securityLevel="loose" />);
    await waitFor(() => expect(mermaid.initialize).toHaveBeenLastCalledWith(expect.objectContaining({ securityLevel: 'loose' })));
  });

  it('follows the nearest data-mode, draws again when it changes, and mode overrides it', async () => {
    const { rerender } = render(<MermaidDiagram value="graph A" />);
    await drawn();
    expect(themes()).toEqual(['dark']);
    act(() => document.documentElement.setAttribute('data-mode', 'light'));
    await waitFor(() => expect(themes()).toEqual(['dark', 'default']));
    rerender(<MermaidDiagram value="graph A" mode="dark" />);
    await waitFor(() => expect(themes()).toEqual(['dark', 'default', 'dark']));
    cleanup();
    document.documentElement.setAttribute('data-mode', 'dark');
    render(<div data-mode="light"><MermaidDiagram value="graph B" /></div>);
    await drawn();
    expect(themes().at(-1)).toBe('default');
  });

  it('a source that does not parse stays readable, is reported, never reaches render, and does not block the next', async () => {
    const onRenderError = vi.fn();
    const { rerender } = render(<MermaidDiagram value="bad" onRenderError={onRenderError} renderSource={(value) => <samp>{value}</samp>} />);
    await waitFor(() => expect(onRenderError).toHaveBeenCalledWith(new Error('Parse error')));
    expect(screen.getByText('bad').tagName).toBe('SAMP');
    expect(mermaid.render).not.toHaveBeenCalled();
    rerender(<MermaidDiagram value="graph A" onRenderError={onRenderError} />);
    await drawn();
  });

  it("binds the source's click handlers to the inserted drawing, once per drawing", async () => {
    const bindFunctions = vi.fn((element: Element) => { expect(element.querySelector('svg')).not.toBeNull(); });
    mermaid.render.mockResolvedValue({ svg: '<svg/>', bindFunctions });
    const { rerender } = render(<MermaidDiagram value="graph A" securityLevel="loose" />);
    await drawn();
    rerender(<MermaidDiagram value="graph A" securityLevel="loose" label="Flow" />);
    expect(bindFunctions).toHaveBeenCalledTimes(1);
  });

  it("pins mermaid 11's empty tooltip to the top of the page, and leaves one mermaid has placed", async () => {
    const tooltip = document.body.appendChild(document.createElement('div'));
    tooltip.className = 'mermaidTooltip';
    mermaid.render.mockResolvedValue({ svg: '<svg/>', bindFunctions: vi.fn() });
    const { rerender } = render(<MermaidDiagram value="graph A" />);
    await drawn();
    expect(tooltip.style.top).toBe('0px');
    tooltip.style.top = '40px';
    rerender(<MermaidDiagram value="graph B" />);
    await waitFor(() => expect(mermaid.render).toHaveBeenCalledTimes(2));
    await drawn();
    expect(tooltip.style.top).toBe('40px');
    tooltip.remove();
  });

  it('a re-render keeps the drawing and its accessible name', async () => {
    const { rerender } = render(<MermaidDiagram value="graph A" label="Flow" title="a" />);
    const image = await drawn();
    rerender(<MermaidDiagram value="graph A" label="Flow" title="b" />);
    expect(screen.getByRole('img', { name: 'Flow' })).toBe(image);
  });

  it('diagrams configure and draw one at a time', async () => {
    const order: string[] = [];
    mermaid.initialize.mockImplementation(({ securityLevel }) => { order.push(securityLevel); });
    mermaid.render.mockImplementation(async (_id: string, text: string) => { await new Promise((done) => setTimeout(done, 5)); order.push(text); return { svg: '<svg/>' }; });
    render(<><MermaidDiagram value="one" /><MermaidDiagram value="two" securityLevel="loose" /></>);
    await waitFor(() => expect(screen.getAllByRole('img')).toHaveLength(2));
    expect(order).toEqual(['strict', 'one', 'loose', 'two']);
  });

  it('forwards ref and props, merges slotProps, and unstyled drops ABMEX classes', async () => {
    const ref = { current: null as HTMLElement | null };
    const { container } = render(<MermaidDiagram value="graph A" caption="c" ref={ref} title="t" unstyled slotProps={{ drawing: { className: 'mine' } }} />);
    const image = await drawn();
    expect(ref.current).toBe(container.querySelector('figure'));
    expect(ref.current!.title).toBe('t');
    expect(image.parentElement!.classList).toContain('mine');
    for (const el of container.querySelectorAll('[data-slot]')) expect([...el.classList].filter((cls) => !cls.startsWith('abmex-') && cls !== 'mine')).toEqual([]);
  });
});
