// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expectAnatomy } from '../../contract/__tests__/anatomy';
import { ToggleButton } from '../ToggleButton';
import { ToggleButtonGroup } from './index';
import manifest from './ToggleButtonGroup.manifest.json';

afterEach(cleanup);

describe('ToggleButtonGroup (atom on RAC ToggleButtonGroup)', () => {
  it('gives its ABMEX ToggleButtons single selection and arrow keys through RAC context (CCC-7)', async () => {
    const user = userEvent.setup();
    const onSelectionChange = vi.fn();
    const { container } = render(
      <ToggleButtonGroup aria-label="Align" defaultSelectedKeys={['left']} onSelectionChange={onSelectionChange}>
        <ToggleButton id="left">Left</ToggleButton>
        <ToggleButton id="right">Right</ToggleButton>
      </ToggleButtonGroup>,
    );
    expectAnatomy(container, manifest, { all: true });
    expect(screen.getByRole('radiogroup', { name: 'Align' })).toBeTruthy();
    await user.tab();
    await user.keyboard('{ArrowRight}');
    expect(document.activeElement).toBe(screen.getByRole('radio', { name: 'Right' }));
    await user.keyboard(' ');
    expect([...onSelectionChange.mock.calls.at(-1)![0]]).toEqual(['right']);
  });
});
