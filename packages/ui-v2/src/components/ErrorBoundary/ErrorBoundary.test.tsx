// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { expectAnatomy } from '../../contract/__tests__/anatomy';
import { ErrorBoundary } from './index';
import manifest from './ErrorBoundary.manifest.json';

afterEach(cleanup);

function Boom(): never {
  throw new Error('boom');
}

describe('ErrorBoundary (atom)', () => {
  it('renders children; on error the default role="alert" fallback with identity; onError reports', () => {
    const quiet = vi.spyOn(console, 'error').mockImplementation(() => {});
    const onError = vi.fn();
    const { container } = render(<ErrorBoundary onError={onError}><Boom /></ErrorBoundary>);
    expectAnatomy(container, manifest, { all: true });
    expect(screen.getByRole('alert').classList).toContain('abmex-ErrorBoundary');
    expect(onError.mock.calls[0]?.[0].message).toBe('boom');
    quiet.mockRestore();
  });

  it('a fallback function gets the error and a reset', async () => {
    const quiet = vi.spyOn(console, 'error').mockImplementation(() => {});
    const user = userEvent.setup();
    function Toggle() {
      const [broken, setBroken] = useState(true);
      return (
        <ErrorBoundary fallback={(error, reset) => <button type="button" onClick={() => { setBroken(false); reset(); }}>{error.message}: retry</button>}>
          {broken ? <Boom /> : <span>ok</span>}
        </ErrorBoundary>
      );
    }
    render(<Toggle />);
    await user.click(screen.getByRole('button', { name: 'boom: retry' }));
    expect(screen.getByText('ok')).toBeTruthy();
    quiet.mockRestore();
  });
});
