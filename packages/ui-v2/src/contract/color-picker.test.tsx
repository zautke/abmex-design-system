// @vitest-environment jsdom
// ColorPicker and FileTrigger are RAC's, re-exported unchanged; this proves they drive ABMEX parts.
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import './__tests__/anatomy';
import { Button } from '../components/Button';
import { ColorField } from '../components/ColorField';
import { ColorPicker } from '../components/ColorPicker';
import { ColorSwatch } from '../components/ColorSwatch';
import { FileTrigger } from '../components/FileTrigger';

afterEach(cleanup);

describe('RAC re-exports with ABMEX parts', () => {
  it('ColorPicker shares one color between an ABMEX ColorField and ColorSwatch', async () => {
    const user = userEvent.setup();
    render(
      <ColorPicker defaultValue="#000000">
        <ColorSwatch />
        <ColorField aria-label="Hex"><ColorField.Input /></ColorField>
      </ColorPicker>,
    );
    const input = screen.getByRole('textbox', { name: 'Hex' });
    await user.clear(input);
    await user.type(input, '#ff0000');
    await user.tab();
    expect(screen.getByRole('img').getAttribute('aria-label')).toMatch(/red/i);
  });

  it('FileTrigger opens a file picker from an ABMEX Button and reports the files', async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn();
    const { container } = render(<FileTrigger onSelect={onSelect}><Button>Upload</Button></FileTrigger>);
    const file = new File(['x'], 'a.txt', { type: 'text/plain' });
    await user.upload(container.querySelector('input[type=file]') as HTMLInputElement, file);
    expect(onSelect.mock.calls[0]?.[0][0].name).toBe('a.txt');
  });
});
