// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expectAnatomy } from '../../contract/__tests__/anatomy';
import { CopyButton } from './index';
import manifest from './CopyButton.manifest.json';

afterEach(cleanup);

describe('CopyButton (compound on Button)', () => {
  it('copies through the injectable onCopy, then shows the copied label; failures reach onCopyError', async () => {
    const user = userEvent.setup();
    const onCopy = vi.fn(async () => {});
    const { container } = render(<CopyButton value="npm i" onCopy={onCopy} />);
    expectAnatomy(container, manifest);
    await user.tab();
    await user.keyboard('{Enter}');
    expect(onCopy).toHaveBeenCalledWith('npm i');
    expect(await screen.findByText('Copied')).toBeTruthy();
    cleanup();
    const onCopyError = vi.fn();
    render(<CopyButton value="x" onCopy={async () => { throw new Error('denied'); }} onCopyError={onCopyError} />);
    await user.click(screen.getByRole('button', { name: 'Copy' }));
    expect(onCopyError).toHaveBeenCalled();
    expect(screen.getByText('Copy')).toBeTruthy();
  });
});
