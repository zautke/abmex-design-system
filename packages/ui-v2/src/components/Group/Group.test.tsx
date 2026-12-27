// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expectAnatomy } from '../../contract/__tests__/anatomy';
import { Input } from '../Input';
import { Group } from './index';
import manifest from './Group.manifest.json';

afterEach(cleanup);

describe('Group (atom on RAC Group)', () => {
  it('role group with no provider; mirrors focus-within and invalid from RAC', async () => {
    const user = userEvent.setup();
    const { container } = render(<Group aria-label="Search" isInvalid><Input aria-label="Q" /></Group>);
    expectAnatomy(container, manifest, { all: true });
    const group = screen.getByRole('group', { name: 'Search' });
    expect(group.hasAttribute('data-invalid')).toBe(true);
    await user.tab();
    expect(group.hasAttribute('data-focus-within')).toBe(true);
  });
});
