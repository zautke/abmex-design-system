// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createRef, type ReactNode } from 'react';
import { OrphanPartError } from '../../contract/contract';
import * as entry from './index';
import { Disclosure, type DisclosureProps } from './index';
import manifest from './Disclosure.manifest.json';

afterEach(cleanup);

function Fixture({ children = 'Body', ...props }: DisclosureProps & { children?: ReactNode }) {
  return (
    <Disclosure {...props}>
      <Disclosure.Heading>
        <Disclosure.Trigger>
          Details
          <Disclosure.Indicator />
        </Disclosure.Trigger>
      </Disclosure.Heading>
      <Disclosure.Panel>{children}</Disclosure.Panel>
    </Disclosure>
  );
}

const trigger = () => screen.getByRole('button', { name: 'Details' });
const panel = (container: HTMLElement) => container.querySelector<HTMLElement>('[data-slot="disclosure-panel"]')!;

describe('Disclosure (compound on RAC Disclosure)', () => {
  it('exports the compound and its recipe, with every manifest part on the compound (CF-05 as amended)', () => {
    // RAC's contexts for the folder are re-exported beside the compound (OD-4); they are not parts.
    expect(Object.keys(entry).filter((name) => !name.endsWith('Context')).sort()).toEqual(['Disclosure', 'disclosureVariants']);
    expect(typeof entry.disclosureVariants().panel()).toBe('string');
    for (const part of Object.keys(manifest.partMap).filter((p) => p !== 'Root')) {
      expect(typeof (Disclosure as unknown as Record<string, unknown>)[part]).toBe('function');
    }
  });

  it('renders with no provider, one element per manifest part (CF-27, CF-02)', () => {
    const { container } = render(<Fixture />);
    const slots = [...container.querySelectorAll('[data-slot]')].map((n) => n.getAttribute('data-slot'));
    expect(new Set(slots)).toEqual(new Set(manifest.parts));
    expect(slots).toHaveLength(manifest.parts.length);
  });

  it('gets ids, aria pair and hiding from RAC; the trigger is the ABMEX Button in slot "trigger"', () => {
    const { container } = render(<Fixture />);
    const button = trigger();
    expect(button.getAttribute('slot')).toBe('trigger');
    expect(button.getAttribute('aria-expanded')).toBe('false');
    expect(button.getAttribute('aria-controls')).toBe(panel(container).id);
    expect(button.className).toContain('w-full');
    expect(panel(container).hidden).toBe(true);
    expect(container.querySelector('h3')?.getAttribute('data-slot')).toBe('disclosure-heading');
  });

  it('toggles on press and mirrors state as data-expanded on root and indicator (CF-08)', async () => {
    const user = userEvent.setup();
    const { container } = render(<Fixture />);
    await user.click(trigger());
    expect(trigger().getAttribute('aria-expanded')).toBe('true');
    expect(panel(container).hidden).toBe(false);
    expect(container.querySelector('[data-slot="disclosure"]')!.hasAttribute('data-expanded')).toBe(true);
    expect(container.querySelector('[data-slot="disclosure-indicator"]')!.hasAttribute('data-expanded')).toBe(true);
  });

  it('keyboard: Tab reaches the trigger, Enter and Space toggle, Tab leaves', async () => {
    const user = userEvent.setup();
    render(<><Fixture /><button type="button">After</button></>);
    await user.tab();
    expect(document.activeElement).toBe(trigger());
    await user.keyboard('{Enter}');
    expect(trigger().getAttribute('aria-expanded')).toBe('true');
    await user.keyboard(' ');
    expect(trigger().getAttribute('aria-expanded')).toBe('false');
    await user.tab();
    expect(document.activeElement).toBe(screen.getByRole('button', { name: 'After' }));
  });

  it('controlled: onExpandedChange reports, and a controlled isExpanded is the veto (CF-13 on RAC)', async () => {
    const user = userEvent.setup();
    const onExpandedChange = vi.fn();
    render(<Fixture isExpanded={false} onExpandedChange={onExpandedChange} />);
    await user.click(trigger());
    expect(onExpandedChange).toHaveBeenCalledWith(true);
    expect(trigger().getAttribute('aria-expanded')).toBe('false');
  });

  it('isDisabled reaches the trigger through RAC context', () => {
    render(<Fixture isDisabled />);
    expect(trigger()).toHaveProperty('disabled', true);
  });

  it('every part carries its abmex-* class beside data-slot; the trigger carries Button\'s too; never react-aria-* (OD-6)', () => {
    const { container } = render(<Fixture defaultExpanded />);
    const expected: Record<string, string[]> = {
      disclosure: ['abmex-Disclosure'],
      'disclosure-heading': ['abmex-Disclosure-Heading'],
      'disclosure-trigger': ['abmex-Button', 'abmex-Disclosure-Trigger'],
      'disclosure-panel': ['abmex-Disclosure-Panel'],
      'disclosure-indicator': ['abmex-Disclosure-Indicator'],
    };
    for (const el of container.querySelectorAll('[data-slot]')) {
      for (const cls of expected[el.getAttribute('data-slot')!]!) expect(el.classList).toContain(cls);
      expect(el.className).not.toMatch(/react-aria-/);
    }
  });

  it('unstyled on the root reaches every part: only identity classes remain', () => {
    const { container } = render(<Fixture unstyled />);
    for (const el of container.querySelectorAll('[data-slot]')) {
      expect([...el.classList].every((cls) => cls.startsWith('abmex-'))).toBe(true);
    }
  });

  it('forwards refs: root and panel to their <div>, trigger to its <button> (CF-12)', () => {
    const root = createRef<HTMLDivElement>();
    const button = createRef<HTMLButtonElement>();
    const body = createRef<HTMLDivElement>();
    render(
      <Disclosure ref={root}>
        <Disclosure.Heading><Disclosure.Trigger ref={button}>Details</Disclosure.Trigger></Disclosure.Heading>
        <Disclosure.Panel ref={body}>Body</Disclosure.Panel>
      </Disclosure>,
    );
    expect(root.current?.getAttribute('data-slot')).toBe('disclosure');
    expect(button.current).toBeInstanceOf(HTMLButtonElement);
    expect(body.current?.getAttribute('data-slot')).toBe('disclosure-panel');
  });

  it('a part outside its root throws OrphanPartError (CF-15)', () => {
    const quiet = vi.spyOn(console, 'error').mockImplementation(() => {});
    const parts = {
      Heading: <Disclosure.Heading>x</Disclosure.Heading>,
      Trigger: <Disclosure.Trigger>x</Disclosure.Trigger>,
      Panel: <Disclosure.Panel>x</Disclosure.Panel>,
      Indicator: <Disclosure.Indicator />,
    };
    for (const [part, element] of Object.entries(parts)) {
      let caught: unknown;
      try { render(element); } catch (error) { caught = error; }
      expect(caught).toBeInstanceOf(OrphanPartError);
      expect(caught).toMatchObject({ code: 'ABMEX_ORPHAN_PART', component: 'Disclosure', part });
      cleanup();
    }
    quiet.mockRestore();
  });
});
