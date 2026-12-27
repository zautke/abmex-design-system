// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import { expectAnatomy } from '../../contract/__tests__/anatomy';
import { TextField } from '../TextField';
import { Form } from './index';
import manifest from './Form.manifest.json';

afterEach(cleanup);

describe('Form (atom on RAC Form)', () => {
  it('renders a <form> with no provider and passes server validationErrors to fields through RAC FormContext', () => {
    const { container } = render(
      <Form validationErrors={{ email: 'Already registered.' }}>
        <TextField name="email"><TextField.Label>Email</TextField.Label><TextField.Input /><TextField.FieldError /></TextField>
      </Form>,
    );
    expectAnatomy(container, manifest, { all: true });
    expect(container.querySelector('form')).toBeTruthy();
    expect(screen.getByText('Already registered.').classList).toContain('abmex-FieldError');
    expect(screen.getByRole('textbox').getAttribute('aria-invalid')).toBe('true');
  });
});
