// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { createRef, type ReactElement } from 'react';
import { OrphanPartError } from '../../contract/contract';
import { expectAnatomy } from '../../contract/__tests__/anatomy';
import * as root from '../../index';
import * as entry from './index';
import { Toast, ToastQueue, ToastRegion, type ToastRegionProps } from './index';
import manifest from './Toast.manifest.json';

afterEach(cleanup);

interface Note { title: string; description?: string }

function Fixture({ queue, ...props }: { queue: ToastQueue<Note> } & Partial<ToastRegionProps<Note>>) {
  return (
    <ToastRegion queue={queue} {...props}>
      {({ toast }) => (
        <Toast toast={toast}>
          <Toast.Content>
            <Toast.Title>{toast.content.title}</Toast.Title>
            {toast.content.description && <Toast.Description>{toast.content.description}</Toast.Description>}
          </Toast.Content>
          <Toast.Close />
        </Toast>
      )}
    </ToastRegion>
  );
}

const withToast = (note: Note = { title: 'Saved', description: 'Your changes are live.' }) => {
  const queue = new ToastQueue<Note>();
  queue.add(note);
  return queue;
};

describe('Toast (compounds on RAC UNSTABLE_Toast*, stable ABMEX names)', () => {
  it('exports the two compounds, the recipe and RAC\'s queue under stable names (CF-05)', () => {
    expect(Object.keys(entry).sort()).toEqual(['Toast', 'ToastQueue', 'ToastRegion', 'UNSTABLE_ToastStateContext', 'toastVariants']);
    expect(typeof ToastRegion.List).toBe('function');
    for (const part of ['Content', 'Title', 'Description', 'Close']) expect(typeof (Toast as unknown as Record<string, unknown>)[part]).toBe('function');
    expect(manifest.lifecycle.status).toBe('alpha');
  });

  it('ships its stable names only from @abmex/ui-v2/experimental/Toast (alpha = exported under /experimental, GOVERNANCE.md); the root has RAC\'s UNSTABLE_ names for the same objects (OD-4)', () => {
    const rootExports: Record<string, unknown> = root;
    expect(Object.keys(rootExports).filter((name) => /toast/i.test(name) && !name.startsWith('use')).sort()).toEqual([
      'UNSTABLE_Toast', 'UNSTABLE_ToastContent', 'UNSTABLE_ToastList', 'UNSTABLE_ToastQueue', 'UNSTABLE_ToastRegion', 'UNSTABLE_ToastStateContext',
    ]);
    expect([root.UNSTABLE_Toast, root.UNSTABLE_ToastContent, root.UNSTABLE_ToastList, root.UNSTABLE_ToastQueue, root.UNSTABLE_ToastRegion]).toEqual([Toast, Toast.Content, ToastRegion.List, ToastQueue, ToastRegion]);
    const exports = JSON.parse(readFileSync(resolve(process.cwd(), 'packages/ui-v2/package.json'), 'utf8')).exports;
    expect(exports['./experimental/*'].import).toBe('./dist/experimental/*/index.js');
    expect(manifest.entry).toBe('@abmex/ui-v2/experimental/Toast');
  });

  it('renders nothing while the queue is empty, and every part with no provider once a toast is queued (CF-27, CF-02, OD-6)', () => {
    const queue = new ToastQueue<Note>();
    render(<Fixture queue={queue} />);
    expect(document.body.querySelector('[data-slot]')).toBeNull();
    act(() => { queue.add({ title: 'Saved', description: 'Your changes are live.' }); });
    expectAnatomy(document.body, manifest, { all: true });
  });

  it('RAC wires the region landmark and labels the toast by Title and describes it by Description through slots (CCC-7)', () => {
    render(<Fixture queue={withToast()} />);
    expect(screen.getByRole('region').getAttribute('data-slot')).toBe('toast-region');
    const toast = screen.getByRole('alertdialog', { name: 'Saved' });
    expect(toast.getAttribute('aria-describedby')).toBe(screen.getByText('Your changes are live.').id);
    expect(screen.getByText('Saved').classList).toContain('abmex-Text');
  });

  it('Close (slot "close") carries RAC\'s label and closes the toast; the queued toast\'s onClose runs', async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();
    const queue = new ToastQueue<Note>();
    queue.add({ title: 'Saved' }, { onClose });
    render(<Fixture queue={queue} />);
    const close = screen.getByRole('button', { name: 'Close' });
    expect(close.classList).toContain('abmex-Button');
    await user.click(close);
    expect(onClose).toHaveBeenCalledOnce();
    expect(screen.queryByRole('alertdialog')).toBeNull();
  });

  it('keyboard: F6 moves focus into the region, Tab reaches Close, Enter closes', async () => {
    const user = userEvent.setup();
    render(<><button type="button">Before</button><Fixture queue={withToast()} /></>);
    await user.tab();
    await user.keyboard('{F6}');
    expect(screen.getByRole('region').contains(document.activeElement)).toBe(true);
    while (document.activeElement !== screen.getByRole('button', { name: 'Close' })) await user.tab();
    await user.keyboard('{Enter}');
    expect(screen.queryByRole('alertdialog')).toBeNull();
  });

  it('unstyled on each root reaches its parts: only identity classes remain', () => {
    const queue = withToast();
    render(
      <ToastRegion queue={queue} unstyled>
        {({ toast }) => (
          <Toast toast={toast} unstyled>
            <Toast.Content><Toast.Title>{toast.content.title}</Toast.Title></Toast.Content>
            <Toast.Close />
          </Toast>
        )}
      </ToastRegion>,
    );
    for (const el of document.body.querySelectorAll('[data-slot^="toast"]')) {
      expect([...el.classList].every((cls) => cls.startsWith('abmex-')), el.getAttribute('data-slot')!).toBe(true);
    }
  });

  it('an explicit ToastRegion.List child works as RAC\'s, with the consumer\'s className winning a conflict', () => {
    render(
      <ToastRegion queue={withToast()}>
        <ToastRegion.List<Note> className="gap-4">
          {({ toast }) => <Toast toast={toast}><Toast.Title>{toast.content.title}</Toast.Title></Toast>}
        </ToastRegion.List>
      </ToastRegion>,
    );
    const list = document.body.querySelector('[data-slot="toast-list"]')!;
    expect(list.tagName).toBe('OL');
    expect(list.classList).toContain('gap-4');
    expect(list.classList).not.toContain('gap-2');
  });

  it('forwards refs: region and toast to their <div> (CF-12)', () => {
    const region = createRef<HTMLDivElement>();
    const item = createRef<HTMLDivElement>();
    render(
      <ToastRegion queue={withToast()} ref={region}>
        {({ toast }) => <Toast toast={toast} ref={item}><Toast.Title>{toast.content.title}</Toast.Title></Toast>}
      </ToastRegion>,
    );
    expect(region.current?.getAttribute('data-slot')).toBe('toast-region');
    expect(item.current?.getAttribute('data-slot')).toBe('toast');
  });

  it('a part outside its root throws OrphanPartError (CF-15)', () => {
    const quiet = vi.spyOn(console, 'error').mockImplementation(() => {});
    const cases: [string, string, ReactElement][] = [
      ['ToastRegion', 'List', <ToastRegion.List>{() => <div />}</ToastRegion.List>],
      ['Toast', 'Content', <Toast.Content>x</Toast.Content>],
      ['Toast', 'Title', <Toast.Title>x</Toast.Title>],
      ['Toast', 'Description', <Toast.Description>x</Toast.Description>],
      ['Toast', 'Close', <Toast.Close />],
    ];
    for (const [component, part, element] of cases) {
      let caught: unknown;
      try { render(element); } catch (error) { caught = error; }
      expect(caught).toBeInstanceOf(OrphanPartError);
      expect(caught).toMatchObject({ component, part });
      cleanup();
    }
    quiet.mockRestore();
  });
});
