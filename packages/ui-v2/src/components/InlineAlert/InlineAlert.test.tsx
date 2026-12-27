// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import { expectAnatomy } from '../../contract/__tests__/anatomy';
import * as entry from './index';
import { InlineAlert } from './index';
import manifest from './InlineAlert.manifest.json';

afterEach(cleanup);

describe('InlineAlert (presentational atom, an in-flow notice)', () => {
  it('exports the component and its recipe', () => {
    expect(Object.keys(entry).sort()).toEqual(['InlineAlert', 'inlineAlertVariants']);
  });

  it('renders every part with no provider; tone from tokens (CF-02, CF-27)', () => {
    const { container } = render(<InlineAlert tone="warning" title="Keyword results only" action={<button>Retry</button>}>The embedder is unreachable.</InlineAlert>);
    expectAnatomy(container, manifest, { all: true });
    const root = screen.getByRole('status');
    expect(root.dataset.tone).toBe('warning');
    expect(root.classList).toContain('bg-warning-soft');
    expect(root.textContent).toBe('Keyword results onlyThe embedder is unreachable.Retry');
    expect(screen.getByRole('button', { name: 'Retry' }).parentElement!.dataset.slot).toBe('inline-alert-action');
  });

  it('danger is an alert; info and warning are a status', () => {
    render(<><InlineAlert tone="danger">Search failed</InlineAlert><InlineAlert>Saved</InlineAlert></>);
    expect(screen.getByRole('alert').textContent).toBe('Search failed');
    expect(screen.getByRole('status').classList).toContain('bg-info-soft');
  });

  it('a part with no content is not rendered', () => {
    const { container } = render(<InlineAlert>Only a body</InlineAlert>);
    expect([...container.querySelectorAll('[data-slot]')].map((node) => (node as HTMLElement).dataset.slot)).toEqual(['inline-alert', 'inline-alert-body']);
  });

  it('unstyled drops the ABMEX classes and keeps the identity classes; className and slotProps apply (CF-07, CF-10)', () => {
    const { container } = render(<InlineAlert unstyled className="mine" title="T" slotProps={{ title: { className: 'mine-title' } }}>B</InlineAlert>);
    const root = container.querySelector('[data-slot="inline-alert"]')!;
    expect(root.className).toBe('abmex-InlineAlert mine');
    expect(container.querySelector('[data-slot="inline-alert-title"]')!.className).toBe('abmex-InlineAlert-Title mine-title');
  });

  it('a caller can override the role', () => {
    render(<InlineAlert role="note">Quiet</InlineAlert>);
    expect(screen.getByRole('note').textContent).toBe('Quiet');
  });
});
