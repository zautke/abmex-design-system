// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expectAnatomy } from '../../contract/__tests__/anatomy';
import { Button } from '../Button';
import { Heading } from '../Heading';
import { OrphanPartError } from '../../contract/contract';
import { Sheet, SheetBackdrop, SheetOverlay, SheetTrigger } from './index';
import manifest from './Sheet.manifest.json';

afterEach(cleanup);

describe('Sheet (atom with parts on RAC Sheet)', () => {
  it('opens from an ABMEX Button through RAC SheetTrigger with overlay, backdrop and content parts; the ABMEX Button in slot "close" closes it', async () => {
    const user = userEvent.setup();
    const onOpenChange = vi.fn();
    render(
      <SheetTrigger onOpenChange={onOpenChange}>
        <Button>Filters</Button>
        <Sheet slotProps={{ backdrop: { className: 'mine' } }}>
          <Sheet.Content aria-label="Filters"><Heading slot="title">Filters</Heading><Button slot="close">Done</Button></Sheet.Content>
        </Sheet>
      </SheetTrigger>,
    );
    await user.click(screen.getByRole('button', { name: 'Filters' }));
    expectAnatomy(document.body, manifest, { all: true });
    expect(document.querySelector('[data-slot="sheet-backdrop"]')!.classList).toContain('mine');
    await user.click(screen.getByRole('button', { name: 'Done' }));
    expect(onOpenChange).toHaveBeenLastCalledWith(false);
  });

  it('slotProps forwards every key to the overlay and the backdrop, as an object or a function of the render state (audit G3)', () => {
    const onClick = vi.fn();
    const seen = vi.fn();
    render(
      <Sheet
        isOpen
        slotProps={{
          overlay: { id: 'overlay', title: 'Overlay', className: 'o-mine', style: { cursor: 'wait' }, 'data-mine': 'o' } as never,
          backdrop: (state) => { seen(state.position); return { id: 'backdrop', className: 'b-mine', style: { cursor: 'pointer' }, onClick, 'data-mine': 'b' } as never; },
        }}
      >
        <Sheet.Content aria-label="Filters">x</Sheet.Content>
      </Sheet>,
    );
    const overlay = document.querySelector<HTMLElement>('[data-slot="sheet-overlay"]')!;
    expect([overlay.id, overlay.title, overlay.getAttribute('data-mine'), overlay.style.cursor]).toEqual(['overlay', 'Overlay', 'o', 'wait']);
    expect([...overlay.classList]).toEqual(expect.arrayContaining(['abmex-Sheet-Overlay', 'z-layer-modal', 'o-mine']));
    const backdrop = document.querySelector<HTMLElement>('[data-slot="sheet-backdrop"]')!;
    expect([backdrop.id, backdrop.getAttribute('data-mine'), backdrop.style.cursor]).toEqual(['backdrop', 'b', 'pointer']);
    expect([...backdrop.classList]).toEqual(expect.arrayContaining(['abmex-Sheet-Backdrop', 'bg-backdrop', 'b-mine']));
    backdrop.click();
    expect(onClick).toHaveBeenCalled();
    expect(seen).toHaveBeenCalledWith('bottom');
  });

  it('render (RAC): Sheet forwards it to the sheet element, alone and inside Sheet.Overlay', () => {
    render(<Sheet isOpen render={(props) => <div {...props} data-mine="alone" />}><Sheet.Content aria-label="F">x</Sheet.Content></Sheet>);
    expect(document.querySelector('[data-slot="sheet"]')!.getAttribute('data-mine')).toBe('alone');
    cleanup();
    render(<Sheet.Overlay isOpen><Sheet render={(props) => <div {...props} data-mine="inside" />}><Sheet.Content aria-label="F">x</Sheet.Content></Sheet></Sheet.Overlay>);
    expect(document.querySelector('[data-slot="sheet"]')!.getAttribute('data-mine')).toBe('inside');
  });
});

describe('Sheet.Overlay and Sheet.Backdrop (RAC SheetOverlay and SheetBackdrop as parts, audit G3)', () => {
  it('are exported under RAC\'s names', () => {
    expect(SheetOverlay).toBe(Sheet.Overlay);
    expect(SheetBackdrop).toBe(Sheet.Backdrop);
  });

  it('RAC\'s anatomy: one overlay, one backdrop, one sheet; each part takes RAC\'s own props and Sheet\'s props stay on the sheet', async () => {
    const user = userEvent.setup();
    const seen = vi.fn();
    render(
      <SheetTrigger>
        <Button>Filters</Button>
        <Sheet.Overlay position="right" lang="en" className={(state) => { seen(state.position); return 'o-mine'; }}>
          <Sheet.Backdrop lang="de" className={({ position }) => `b-${position}`} style={{ cursor: 'pointer' }} swipeAnimation="fade-in" swipeAnimationRange={{ start: 0, end: 1 }} />
          <Sheet lang="fr" data-sheet="">
            <Sheet.Content aria-label="Filters"><Button slot="close">Done</Button></Sheet.Content>
          </Sheet>
        </Sheet.Overlay>
      </SheetTrigger>,
    );
    await user.click(screen.getByRole('button', { name: 'Filters' }));
    expectAnatomy(document.body, manifest, { all: true });
    for (const slot of ['sheet-overlay', 'sheet-backdrop', 'sheet']) expect(document.querySelectorAll(`[data-slot="${slot}"]`), slot).toHaveLength(1);
    const overlay = document.querySelector<HTMLElement>('[data-slot="sheet-overlay"]')!;
    expect(overlay.lang).toBe('en');
    expect([...overlay.classList]).toEqual(expect.arrayContaining(['abmex-Sheet-Overlay', 'z-layer-modal', 'o-mine']));
    expect(seen).toHaveBeenCalledWith('right');
    const backdrop = document.querySelector<HTMLElement>('[data-slot="sheet-backdrop"]')!;
    expect(backdrop.lang).toBe('de');
    expect(backdrop.style.cursor).toBe('pointer');
    expect([...backdrop.classList]).toEqual(expect.arrayContaining(['abmex-Sheet-Backdrop', 'bg-backdrop', 'b-right']));
    const sheet = document.querySelector<HTMLElement>('[data-slot="sheet"]')!;
    expect(sheet.lang).toBe('fr');
    expect(sheet.hasAttribute('data-sheet')).toBe(true);
    expect(sheet.getAttribute('data-position')).toBe('right');
  });

  it('unstyled on the overlay reaches the backdrop, the sheet and the content', () => {
    render(<Sheet.Overlay isOpen unstyled><Sheet.Backdrop /><Sheet><Sheet.Content aria-label="F">x</Sheet.Content></Sheet></Sheet.Overlay>);
    expect(document.querySelector('[data-slot="sheet-backdrop"]')!.classList).not.toContain('bg-backdrop');
    expect(document.querySelector('[data-slot="sheet"]')!.classList).not.toContain('bg-overlay');
    expect(document.querySelector('[data-slot="sheet-content"]')!.classList).not.toContain('p-4');
  });

  it('CF-15: Sheet.Backdrop outside a Sheet.Overlay throws OrphanPartError', () => {
    const error = vi.spyOn(console, 'error').mockImplementation(() => {});
    expect(() => render(<Sheet.Backdrop />)).toThrow(OrphanPartError);
    error.mockRestore();
  });
});
