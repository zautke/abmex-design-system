// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expectAnatomy } from '../../contract/__tests__/anatomy';
import { IconButton } from './index';
import manifest from './IconButton.manifest.json';

afterEach(cleanup);

describe('IconButton (compound of Button and Icon)', () => {
  it('named by label, square, keyboard-pressable; carries both identities', async () => {
    const user = userEvent.setup();
    const onPress = vi.fn();
    const { container } = render(<IconButton label="Close" icon={<svg />} onPress={onPress} />);
    expectAnatomy(container, manifest);
    const button = screen.getByRole('button', { name: 'Close' });
    expect(button.classList).toContain('abmex-Button');
    expect(button.classList).toContain('abmex-IconButton');
    expect(button.classList).toContain('aspect-square');
    await user.tab();
    await user.keyboard('{Enter}');
    expect(onPress).toHaveBeenCalledTimes(1);
  });
});
