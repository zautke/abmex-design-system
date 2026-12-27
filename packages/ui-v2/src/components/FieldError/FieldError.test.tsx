// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import { FieldError } from './index';

afterEach(cleanup);

// FieldError renders nothing outside an invalid field pattern (RAC); its
// anatomy, identity and wiring are asserted inside TextField's tests.
describe('FieldError (atom on RAC FieldError)', () => {
  it('renders nothing, and does not throw, with no field around it (CF-27)', () => {
    const { container } = render(<FieldError>Required</FieldError>);
    expect(container.innerHTML).toBe('');
    expect(screen.queryByText('Required')).toBeNull();
  });
});
