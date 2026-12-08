// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createRef } from 'react';
import { OrphanPartError } from '../../contract/contract';
import { expectAnatomy } from '../../contract/__tests__/anatomy';
import * as entry from './index';
import { Tabs, type TabsProps } from './index';
import manifest from './Tabs.manifest.json';

afterEach(cleanup);

// jsdom lacks CSS.escape, which RAC's tab focus management calls; browsers have it.
if (!globalThis.CSS?.escape) Object.assign(globalThis, { CSS: { escape: (value: string) => value.replace(/([^\w-])/g, '\\$1') } });

const Fixture = (props: TabsProps) => (
  <Tabs {...props}>
    <Tabs.List aria-label="Sections">
      <Tabs.Tab id="a">Alpha</Tabs.Tab>
      <Tabs.Tab id="b">Beta</Tabs.Tab>
      <Tabs.Tab id="c" isDisabled>Gamma</Tabs.Tab>
    </Tabs.List>
    <Tabs.Panels>
      <Tabs.Panel id="a">Alpha panel</Tabs.Panel>
      <Tabs.Panel id="b">Beta panel</Tabs.Panel>
      <Tabs.Panel id="c">Gamma panel</Tabs.Panel>
    </Tabs.Panels>
  </Tabs>
);

describe('Tabs (compound on RAC Tabs)', () => {
  it('exports the compound and its recipe (CF-05)', () => {
    expect(Object.keys(entry).sort()).toEqual(['Tabs', 'tabsVariants']);
  });

  it('renders every part with no provider, with RAC roles and the tab/panel pairing (CF-02, CF-27)', () => {
    const { container } = render(<Fixture />);
    expectAnatomy(container, manifest, { all: true });
    const tab = screen.getByRole('tab', { name: 'Alpha' });
    expect(tab.getAttribute('aria-selected')).toBe('true');
    expect(screen.getByRole('tabpanel').getAttribute('aria-labelledby')).toBe(tab.id);
    expect(screen.getByRole('tablist', { name: 'Sections' })).toBeTruthy();
  });

  it('keyboard: Tab enters the list, arrows move and select, disabled tab is skipped, Tab moves to the panel', async () => {
    const user = userEvent.setup();
    render(<Fixture />);
    await user.tab();
    expect(document.activeElement).toBe(screen.getByRole('tab', { name: 'Alpha' }));
    await user.keyboard('{ArrowRight}');
    expect(screen.getByRole('tab', { name: 'Beta' }).getAttribute('aria-selected')).toBe('true');
    await user.keyboard('{ArrowRight}');
    expect(document.activeElement).toBe(screen.getByRole('tab', { name: 'Alpha' }));
    await user.keyboard('{ArrowLeft}');
    await user.tab();
    expect(document.activeElement).toBe(screen.getByRole('tabpanel'));
  });

  it('controlled selection reports through RAC and vetoes by not applying (CF-13 as amended)', async () => {
    const user = userEvent.setup();
    const onSelectionChange = vi.fn();
    render(<Fixture selectedKey="a" onSelectionChange={onSelectionChange} />);
    await user.click(screen.getByRole('tab', { name: 'Beta' }));
    expect(onSelectionChange).toHaveBeenCalledWith('b');
    expect(screen.getByRole('tab', { name: 'Alpha' }).getAttribute('aria-selected')).toBe('true');
  });

  it('unstyled reaches every part; refs reach root and tab', () => {
    const root = createRef<HTMLDivElement>();
    const tab = createRef<HTMLDivElement>();
    const { container } = render(
      <Tabs unstyled ref={root}>
        <Tabs.List aria-label="S"><Tabs.Tab id="a" ref={tab}>A</Tabs.Tab></Tabs.List>
        <Tabs.Panel id="a">A</Tabs.Panel>
      </Tabs>,
    );
    for (const el of container.querySelectorAll('[data-slot]')) expect([...el.classList].every((c) => c.startsWith('abmex-'))).toBe(true);
    expect(root.current?.getAttribute('data-slot')).toBe('tabs');
    expect(tab.current?.getAttribute('role')).toBe('tab');
  });

  it('a part outside its root throws OrphanPartError (CF-15)', () => {
    const quiet = vi.spyOn(console, 'error').mockImplementation(() => {});
    expect(() => render(<Tabs.List aria-label="x"><Tabs.Tab id="a">A</Tabs.Tab></Tabs.List>)).toThrow(OrphanPartError);
    cleanup();
    expect(() => render(<Tabs.Panel id="a">A</Tabs.Panel>)).toThrow(OrphanPartError);
    quiet.mockRestore();
  });
});
