// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expectAnatomy } from '../../contract/__tests__/anatomy';
import { Button } from '../Button';
import { Toolbar } from './index';
import manifest from './Toolbar.manifest.json';

afterEach(cleanup);

describe('Toolbar (atom on RAC Toolbar)', () => {
  it('role toolbar with no provider; arrow keys move between controls; Tab leaves', async () => {
    const user = userEvent.setup();
    const { container } = render(<><Toolbar aria-label="Edit"><Button>Cut</Button><Button>Copy</Button></Toolbar><button type="button">After</button></>);
    expectAnatomy(container, manifest, { all: true });
    expect(screen.getByRole('toolbar', { name: 'Edit' }).getAttribute('data-orientation')).toBe('horizontal');
    await user.tab();
    await user.keyboard('{ArrowRight}');
    expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Copy' }));
    await user.tab();
    expect(document.activeElement).toBe(screen.getByRole('button', { name: 'After' }));
  });
});
