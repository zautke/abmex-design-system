// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expectAnatomy } from '../../contract/__tests__/anatomy';
import { ColorField } from './index';
import manifest from './ColorField.manifest.json';

afterEach(cleanup);

describe('ColorField (compound on RAC ColorField)', () => {
  it('typing a hex value and leaving commits it through RAC; FormData carries it', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    const { container } = render(
      <form>
        <ColorField name="brand" onChange={onChange} isInvalid>
          <ColorField.Label>Brand color</ColorField.Label>
          <ColorField.Input />
          <ColorField.Description>Hex.</ColorField.Description>
          <ColorField.FieldError>Invalid color.</ColorField.FieldError>
        </ColorField>
      </form>,
    );
    expectAnatomy(container, manifest, { all: true });
    await user.type(screen.getByRole('textbox', { name: 'Brand color' }), '#336699');
    await user.tab();
    expect(onChange.mock.calls.at(-1)?.[0].toString('hex')).toBe('#336699');
    expect(new FormData(container.querySelector('form')!).get('brand')).toBe('#336699');
  });
});
