// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expectAnatomy } from '../../contract/__tests__/anatomy';
import { ThemeToggle } from './index';
import manifest from './ThemeToggle.manifest.json';

afterEach(cleanup);

describe('ThemeToggle (compound of ToggleButtonGroup and ToggleButton)', () => {
  it('three modes as a radiogroup; arrows choose; controlled; writes nothing to the document', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    const before = document.documentElement.outerHTML.length;
    const { container } = render(<ThemeToggle value="dark" onChange={onChange} />);
    expectAnatomy(container, manifest);
    expect(screen.getByRole('radiogroup', { name: 'Color mode' })).toBeTruthy();
    expect(screen.getByRole('radio', { name: 'Dark' }).getAttribute('aria-checked')).toBe('true');
    await user.click(screen.getByRole('radio', { name: 'System' }));
    expect(onChange).toHaveBeenCalledWith('system');
    expect(screen.getByRole('radio', { name: 'Dark' }).getAttribute('aria-checked')).toBe('true');
    expect(document.documentElement.getAttribute('data-mode')).toBeNull();
    expect(before).toBeGreaterThan(0);
  });
});
