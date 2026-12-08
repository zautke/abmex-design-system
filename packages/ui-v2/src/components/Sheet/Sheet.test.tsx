// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expectAnatomy } from '../../contract/__tests__/anatomy';
import { Button } from '../Button';
import { Heading } from '../Heading';
import { Sheet, SheetTrigger } from './index';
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
});
