// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expectAnatomy } from '../../contract/__tests__/anatomy';
import { TextArea, textAreaVariants } from './index';
import manifest from './TextArea.manifest.json';

afterEach(cleanup);

describe('TextArea (atom on RAC TextArea)', () => {
  it('renders a <textarea> with no provider; its recipe extends Input\'s', () => {
    const { container } = render(<TextArea aria-label="Notes" />);
    expectAnatomy(container, manifest, { all: true });
    const area = screen.getByRole('textbox', { name: 'Notes' });
    expect(area.tagName).toBe('TEXTAREA');
    expect(area.classList).toContain('min-h-20');
    expect(textAreaVariants()).toContain('border-border');
  });

  it('keyboard: Enter types a newline instead of leaving; Tab leaves', async () => {
    const user = userEvent.setup();
    render(<><TextArea aria-label="Notes" /><button type="button">After</button></>);
    await user.tab();
    await user.keyboard('a{Enter}b');
    expect((screen.getByRole('textbox') as HTMLTextAreaElement).value).toBe('a\nb');
    await user.tab();
    expect(document.activeElement).toBe(screen.getByRole('button', { name: 'After' }));
  });
});
