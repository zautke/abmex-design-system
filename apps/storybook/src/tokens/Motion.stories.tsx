import { useState } from 'react';
import { expect } from 'storybook/test';
import { durations, easings } from '@abmex/themes/motion';
import tokens from '../../../../packages/themes/src/motion.tokens.json';
import tailwindLayer from '@abmex/themes/phosphor/phosphor.tailwind.css?raw';
import preview from '../../.storybook/preview';
import { TokenTable, page } from './TokenTable';

// Named animations are read from the Tailwind theme file, the same source the
// `animate-<name>` utilities come from.
const animations = [...tailwindLayer.matchAll(/--animate-([\w-]+):/g)].map(m => m[1] as string);

const track = { position: 'relative' as const, inlineSize: '12rem', blockSize: '1rem', background: 'var(--surface-2)', borderRadius: 'var(--radius)' };
const dot = (moved: boolean, duration: string, ease: string) => ({
  position: 'absolute' as const, insetBlockStart: 0, insetInlineStart: 0, blockSize: '1rem', inlineSize: '1rem', borderRadius: '50%',
  background: 'var(--primary)', transform: moved ? 'translateX(11rem)' : 'none', transition: `transform var(${duration}) var(${ease})`,
});

const durationVar = (name: string) => (name === 'duration' ? '--duration' : `--duration-${name}`);

// The token file's own note on a duration: what it is for.
const note = (name: string) => {
  const text = (tokens as unknown as Record<string, { $description?: string }>)[name]?.$description;
  return text ? `. ${text}` : '';
};

// A token the stylesheet does not define (or defines in a cycle) computes to nothing.
const unresolved = (element: Element, cssVars: string[]) => cssVars.filter((cssVar) => !getComputedStyle(element).getPropertyValue(cssVar).trim());

const meta = preview.meta({
  title: 'ABMEX/Tokens/Motion',
  parameters: {
    layout: 'fullscreen',
    // The rendered token tables run to hundreds of lines of generated JSX; the story's own source is the code to read.
    docs: { source: { type: 'code' } },
  },
});

// Under prefers-reduced-motion every duration but `essential` collapses to 1ms, so the dots jump instead of gliding.
const byName = (filter: string) => (name: string) => name.includes(filter);

export const Durations = meta.story({
  args: { filter: '' },
  argTypes: { filter: { control: 'text', description: 'Show only tokens whose name contains this text' } },
  render: ({ filter }) => {
    const [moved, setMoved] = useState(false);
    return (
      <div style={page}>
        <button type="button" onClick={() => setMoved(m => !m)} style={{ justifySelf: 'start' }}>Play durations</button>
        <TokenTable
          caption="Durations (ease: --ease)"
          rows={Object.entries(durations).filter(([name]) => byName(filter)(name)).map(([name, seconds]) => {
            const cssVar = durationVar(name);
            return { name, cssVar, specimen: <span style={track}><span style={dot(moved, cssVar, '--ease')} /></span>, usage: `${Math.round(seconds * 1000)} ms in motion.tokens.json${note(name)}` };
          })}
        />
      </div>
    );
  },
  play: async ({ canvasElement }) => {
    await expect(unresolved(canvasElement, Object.keys(durations).map(durationVar))).toEqual([]);
  },
});

export const Easings = meta.story({
  args: { filter: '' },
  argTypes: { filter: { control: 'text', description: 'Show only tokens whose name contains this text' } },
  render: ({ filter }) => {
    const [moved, setMoved] = useState(false);
    return (
      <div style={page}>
        <button type="button" onClick={() => setMoved(m => !m)} style={{ justifySelf: 'start' }}>Play easings</button>
        <TokenTable
          caption="Easings (duration: --duration-slow)"
          rows={Object.entries(easings).filter(([name]) => byName(filter)(name)).map(([name, curve]) => ({ name, cssVar: `--${name}`, specimen: <span style={track}><span style={dot(moved, '--duration-slow', `--${name}`)} /></span>, usage: `cubic-bezier(${curve.join(', ')})` }))}
        />
      </div>
    );
  },
  play: async ({ canvasElement }) => {
    await expect(unresolved(canvasElement, Object.keys(easings).map((name) => `--${name}`))).toEqual([]);
  },
});

// Looping animations stop outright under reduced motion; the others collapse to 1ms.
export const NamedAnimations = meta.story({
  args: { filter: '' },
  argTypes: { filter: { control: 'text', description: 'Show only tokens whose name contains this text' } },
  render: ({ filter }) => {
    const [run, setRun] = useState(0);
    return (
      <div style={page}>
        <button type="button" onClick={() => setRun(r => r + 1)} style={{ justifySelf: 'start' }}>Replay</button>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(11rem, 1fr))', gap: 'calc(var(--spacing) * 4)' }}>
          {animations.filter(byName(filter)).map(name => (
            <figure key={`${name}-${run}`} style={{ margin: 0, display: 'grid', gap: 'calc(var(--spacing) * 2)', overflow: 'hidden', padding: 'calc(var(--spacing) * 3)', border: 'var(--border-width) solid var(--border)', background: 'var(--surface)' }}>
              <div className={`animate-${name}`} style={{ blockSize: '2.5rem', borderRadius: 'var(--radius)', background: name === 'shimmer' ? 'linear-gradient(90deg, var(--surface-2), var(--primary-soft), var(--surface-2)) 0 0 / 200% 100%' : 'var(--primary)' }} />
              <figcaption><code style={{ fontFamily: 'var(--font-mono)', color: 'var(--fg)' }}>animate-{name}</code></figcaption>
            </figure>
          ))}
        </div>
      </div>
    );
  },
});
