// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import { ConnectionIndicator } from './index';

afterEach(cleanup);

describe('ConnectionIndicator (on ui-v2 StatusDot)', () => {
  it('connected: names itself Connected and shows the consumer label', () => {
    render(<ConnectionIndicator connectedCount={2} isLoading={false} label="Provider A · 3 models" />);
    const status = screen.getByRole('status', { name: 'Connected' });
    expect(status.textContent).toBe('Provider A · 3 models');
    expect(status.getAttribute('data-state')).toBe('connected');
    expect(status.classList).toContain('abmex-ConnectionIndicator');
    expect(status.querySelector('.abmex-StatusDot')).not.toBeNull();
  });

  it('loading wins over the count; zero providers is Disconnected', () => {
    const { rerender } = render(<ConnectionIndicator connectedCount={2} isLoading label="x" />);
    expect(screen.getByRole('status', { name: 'Connecting' }).textContent).toBe('Connecting…');
    rerender(<ConnectionIndicator connectedCount={0} isLoading={false} label="x" />);
    expect(screen.getByRole('status', { name: 'Disconnected' }).textContent).toBe('No providers connected');
  });

  it('passes className, DOM attributes and ref to the root', () => {
    let node: HTMLDivElement | null = null;
    render(<ConnectionIndicator connectedCount={1} isLoading={false} label="x" className="mine" id="conn" ref={(el) => { node = el; }} />);
    expect(node).toBe(screen.getByRole('status'));
    expect(node!.id).toBe('conn');
    expect(node!.classList).toContain('mine');
  });
});
