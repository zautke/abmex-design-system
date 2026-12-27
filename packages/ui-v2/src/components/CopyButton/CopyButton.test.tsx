// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expectAnatomy } from '../../contract/__tests__/anatomy';
import { CopyButton, type CopyButtonProps } from './index';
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

  it('iconOnly: named by label, one width, and the result is announced beside the button, failure included', async () => {
    const user = userEvent.setup();
    const { container, rerender } = render(<CopyButton iconOnly label="Copy id" value="x" onCopy={async () => {}} resetAfter={50} />);
    const button = screen.getByRole('button', { name: 'Copy id' });
    const live = container.querySelector('[aria-live]')!;
    expect(button.contains(live)).toBe(false);
    expect(button.textContent).toBe('');
    expect(button.classList).toContain('aspect-square');
    await user.click(button);
    await waitFor(() => expect(live.textContent).toBe('Copied'));
    await waitFor(() => expect(live.textContent).toBe(''));
    rerender(<CopyButton iconOnly label="Copy id" value="x" onCopy={async () => { throw new Error('denied'); }} />);
    await user.click(button);
    await waitFor(() => expect(live.textContent).toBe('Not copied'));
    expect(screen.getByRole('button', { name: 'Copy id' })).toBe(button);
  });

  describe('on a plain-HTTP origin (no Clipboard API)', () => {
    const press = async (props: Partial<CopyButtonProps>) => {
      const user = userEvent.setup();
      const onCopyError = vi.fn();
      render(<CopyButton value="npm i" onCopyError={onCopyError} {...props} />);
      Object.defineProperty(navigator, 'clipboard', { value: undefined, configurable: true });
      await user.click(screen.getByRole('button'));
      return onCopyError;
    };
    // jsdom has no execCommand.
    const execCommand = (result: boolean) => {
      const copied: string[] = [];
      document.execCommand = vi.fn(() => { copied.push((document.activeElement as HTMLTextAreaElement).value); return result; });
      return copied;
    };
    afterEach(() => { delete (navigator as Partial<Record<'clipboard', unknown>>).clipboard; delete (document as Partial<Document>).execCommand; });

    it('by default the copy fails and says so', async () => {
      const copied = execCommand(true);
      const onCopyError = await press({});
      await waitFor(() => expect(onCopyError).toHaveBeenCalled());
      expect(copied).toEqual([]);
    });

    it('insecureFallback copies, confirms, returns focus and leaves nothing behind', async () => {
      const copied = execCommand(true);
      const onCopyError = await press({ insecureFallback: true });
      expect(await screen.findByText('Copied')).toBeTruthy();
      expect(onCopyError).not.toHaveBeenCalled();
      expect(copied).toEqual(['npm i']);
      expect(document.activeElement).toBe(screen.getByRole('button'));
      expect(document.querySelector('textarea')).toBeNull();
    });

    it('a refused fallback reaches onCopyError', async () => {
      execCommand(false);
      const onCopyError = await press({ insecureFallback: true });
      await waitFor(() => expect(onCopyError).toHaveBeenCalled());
      expect(screen.getByText('Copy')).toBeTruthy();
    });
  });
});
