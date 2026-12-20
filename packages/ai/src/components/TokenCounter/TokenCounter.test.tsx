// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import { TokenCounter, type TokenCounterUsage } from './index';

afterEach(cleanup);

const latest: TokenCounterUsage = { source: 'reported', inputTokens: 12_000, outputTokens: 400 };
const cumulative: TokenCounterUsage = { source: 'reported', inputTokens: 48_600, outputTokens: 2_150 };

describe('TokenCounter (on ui-v2 Icon)', () => {
  it('formats counts: 12k, 400, 49k, 2.1k; shows no cache or cost groups when unreported', () => {
    const { container } = render(<TokenCounter latest={latest} cumulative={cumulative} />);
    expect(screen.getByRole('group', { name: 'Latest roundtrip tokens' }).textContent).toBe('12k400');
    expect(screen.getByRole('group', { name: 'Cumulative conversation tokens' }).textContent).toBe('49k2.1k');
    expect(screen.queryByRole('group', { name: /cache/i })).toBeNull();
    expect(screen.queryByRole('group', { name: 'Conversation cost' })).toBeNull();
    expect(container.firstElementChild?.classList).toContain('abmex-TokenCounter');
    expect(container.querySelectorAll('.abmex-Icon').length).toBe(4);
  });

  it('cache group shows count and hit rate; reasoning and cost appear when reported', () => {
    render(
      <TokenCounter
        latest={{ ...latest, cacheReadInputTokens: 9_000, cacheWriteInputTokens: 1_000, reasoningOutputTokens: 220 }}
        cumulative={{ ...cumulative, cost: { total: 0.0042 } }}
      />,
    );
    expect(screen.getByRole('group', { name: 'Prompt cache: tokens read and written' }).textContent).toBe('9.0k(75%)');
    expect(screen.getByRole('group', { name: 'Reasoning tokens' }).textContent).toBe('220');
    expect(screen.getByRole('group', { name: 'Conversation cost' }).textContent).toBe('$0.0042');
  });

  it('undefined renders n/a, reported zero renders 0, estimated adds ~', () => {
    render(<TokenCounter latest={{ source: 'estimated', outputTokens: 0 }} cumulative={null} />);
    expect(screen.getByRole('group', { name: 'Latest roundtrip tokens' }).textContent).toBe('~n/a0');
    expect(screen.getByRole('img', { name: 'estimated' })).toBeTruthy();
  });

  it('unavailable or no usage renders Tokens n/a; className, attributes and ref reach the root', () => {
    let node: HTMLDivElement | null = null;
    const { rerender } = render(<TokenCounter latest={latest} cumulative={cumulative} unavailable className="mine" id="tc" ref={(el) => { node = el; }} />);
    expect(node!.textContent).toBe('Tokens n/a');
    expect(node!.id).toBe('tc');
    expect(node!.classList).toContain('mine');
    rerender(<TokenCounter latest={null} cumulative={null} />);
    expect(screen.getByText('Tokens n/a')).toBeTruthy();
  });
});
