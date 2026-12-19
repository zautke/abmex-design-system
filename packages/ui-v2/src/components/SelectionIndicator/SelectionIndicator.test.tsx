// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import '../../contract/__tests__/anatomy';
import { Tabs } from '../Tabs';
import { SelectionIndicator } from './index';

afterEach(cleanup);

describe('SelectionIndicator (atom on RAC SelectionIndicator)', () => {
  it('renders only in the selected ABMEX Tab and follows the selection (RAC context)', async () => {
    const user = userEvent.setup();
    const { container } = render(
      <Tabs>
        <Tabs.List aria-label="S">
          <Tabs.Tab id="a" className="relative">A<SelectionIndicator /></Tabs.Tab>
          <Tabs.Tab id="b" className="relative">B<SelectionIndicator /></Tabs.Tab>
        </Tabs.List>
        <Tabs.Panel id="a">a</Tabs.Panel>
        <Tabs.Panel id="b">b</Tabs.Panel>
      </Tabs>,
    );
    const indicators = () => [...container.querySelectorAll('[data-slot="selection-indicator"]')];
    expect(indicators()).toHaveLength(1);
    expect(screen.getByRole('tab', { name: 'A' }).contains(indicators()[0]!)).toBe(true);
    expect(indicators()[0]!.classList).toContain('abmex-SelectionIndicator');
    await user.click(screen.getByRole('tab', { name: 'B' }));
    expect(screen.getByRole('tab', { name: 'B' }).contains(indicators()[0]!)).toBe(true);
  });
});
