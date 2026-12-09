// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expectAnatomy } from '../../contract/__tests__/anatomy';
import { Button } from '../Button';
import { Tooltip, TooltipTrigger } from './index';
import manifest from './Tooltip.manifest.json';

afterEach(cleanup);

describe('Tooltip (atom on RAC Tooltip)', () => {
  it('keyboard focus on the trigger shows it, it describes the trigger, Escape hides it', async () => {
    const user = userEvent.setup();
    render(<TooltipTrigger><Button>Save</Button><Tooltip>Save the draft</Tooltip></TooltipTrigger>);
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
});
