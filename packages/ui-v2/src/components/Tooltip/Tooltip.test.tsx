// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { OrphanPartError } from '../../contract/contract';
import { expectAnatomy } from '../../contract/__tests__/anatomy';
import { Button } from '../Button';
import { Tooltip, TooltipTrigger } from './index';
import manifest from './Tooltip.manifest.json';

afterEach(cleanup);

describe('Tooltip (atom on RAC Tooltip)', () => {
  it('keyboard focus on the trigger shows it, it describes the trigger, Escape hides it', async () => {
    const user = userEvent.setup();
    render(<TooltipTrigger><Button>Save</Button><Tooltip><Tooltip.Arrow />Save the draft</Tooltip></TooltipTrigger>);
    expect(screen.queryByRole('tooltip')).toBeNull();
    await user.tab();
    const tooltip = await screen.findByRole('tooltip');
    expectAnatomy(document.body, manifest, { all: true });
    expect(screen.getByRole('button', { name: 'Save' }).getAttribute('aria-describedby')).toBe(tooltip.id);
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('tooltip')).toBeNull();
  });

  it('controlled isOpen renders it without interaction; unstyled keeps identity only', () => {
    render(<TooltipTrigger isOpen><Button>Save</Button><Tooltip unstyled>Tip</Tooltip></TooltipTrigger>);
    expect(screen.getByRole('tooltip').getAttribute('class')).toBe('abmex-Tooltip');
  });

  it('Arrow (RAC OverlayArrow) carries the placement RAC resolved; unstyled reaches it; outside a Tooltip it throws (CF-15)', () => {
    render(<TooltipTrigger isOpen><Button>Save</Button><Tooltip placement="bottom"><Tooltip.Arrow className="mine" />Tip</Tooltip></TooltipTrigger>);
    const arrow = document.querySelector<HTMLElement>('[data-slot="tooltip-arrow"]')!;
    expect(arrow.getAttribute('data-placement')).toBe(screen.getByRole('tooltip').getAttribute('data-placement'));
    expect(arrow.classList).toContain('placement-bottom:border-t');
    expect(arrow.classList).toContain('mine');
    cleanup();
    render(<TooltipTrigger isOpen><Button>Save</Button><Tooltip unstyled><Tooltip.Arrow />Tip</Tooltip></TooltipTrigger>);
    expect(document.querySelector('[data-slot="tooltip-arrow"]')!.getAttribute('class')).toBe('abmex-Tooltip-Arrow');
    cleanup();
    const quiet = vi.spyOn(console, 'error').mockImplementation(() => {});
    expect(() => render(<Tooltip.Arrow />)).toThrow(OrphanPartError);
    quiet.mockRestore();
  });
});
