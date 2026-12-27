// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expectAnatomy } from '../../contract/__tests__/anatomy';
import { ToggleButton } from '../ToggleButton';
import { Tooltip, TooltipTrigger } from '../Tooltip';
import { ToggleButtonGroup } from './index';
import manifest from './ToggleButtonGroup.manifest.json';

afterEach(cleanup);

describe('ToggleButtonGroup (atom on RAC ToggleButtonGroup)', () => {
  it('gives its ABMEX ToggleButtons single selection and arrow keys through RAC context (CCC-7)', async () => {
    const user = userEvent.setup();
    const onSelectionChange = vi.fn();
    const { container } = render(
      <ToggleButtonGroup aria-label="Align" defaultSelectedKeys={['left']} onSelectionChange={onSelectionChange}>
        <ToggleButton id="left">Left</ToggleButton>
        <ToggleButton id="right">Right</ToggleButton>
      </ToggleButtonGroup>,
    );
    expectAnatomy(container, manifest, { all: true });
    expect(screen.getByRole('radiogroup', { name: 'Align' })).toBeTruthy();
    await user.tab();
    await user.keyboard('{ArrowRight}');
    expect(document.activeElement).toBe(screen.getByRole('radio', { name: 'Right' }));
    await user.keyboard(' ');
    expect([...onSelectionChange.mock.calls.at(-1)![0]]).toEqual(['right']);
  });
  // Donor intake 2026-12-21: chatgpt-index's ModeToggle (a radio group of search modes with a hint per
  // option) is declined as a component because this covers every feature it has.
  it('covers a search-mode radio group: single, no empty selection, a hint per option, arrows, Tab out', async () => {
    const user = userEvent.setup();
    const onSelectionChange = vi.fn();
    render(
      <>
        <ToggleButtonGroup aria-label="Search mode" selectionMode="single" disallowEmptySelection selectedKeys={['hybrid']} onSelectionChange={onSelectionChange}>
          {[['hybrid', 'Hybrid', 'Keyword and meaning'], ['fulltext', 'Full text', 'Exact keywords']].map(([id, label, hint]) => (
            <TooltipTrigger key={id} delay={0}>
              <ToggleButton id={id}>{label}</ToggleButton>
              <Tooltip>{hint}</Tooltip>
            </TooltipTrigger>
          ))}
        </ToggleButtonGroup>
        <button type="button">After</button>
      </>,
    );
    const hybrid = screen.getByRole('radio', { name: 'Hybrid' });
    expect(hybrid.getAttribute('aria-checked')).toBe('true');
    await user.tab();
    expect(document.activeElement).toBe(hybrid);
    // The hint is a tooltip that keyboard focus opens and that describes the radio.
    const tip = await screen.findByRole('tooltip');
    expect(tip.textContent).toBe('Keyword and meaning');
    expect(hybrid.getAttribute('aria-describedby')).toBe(tip.id);
    // Pressing the selected option keeps it selected (disallowEmptySelection): RAC reports the same set.
    await user.keyboard(' ');
    for (const [keys] of onSelectionChange.mock.calls) expect([...keys]).toEqual(['hybrid']);
    await user.keyboard('{ArrowRight}');
    const fulltext = screen.getByRole('radio', { name: 'Full text' });
    expect(document.activeElement).toBe(fulltext);
    await user.keyboard(' ');
    expect([...onSelectionChange.mock.calls.at(-1)![0]]).toEqual(['fulltext']);
    await user.tab();
    expect(document.activeElement).toBe(screen.getByRole('button', { name: 'After' }));
  });

  it('variant: spaced is the default and keeps its classes; joined is the group\'s, never the button\'s', () => {
    const group = (props: object) => {
      render(<ToggleButtonGroup aria-label="Align" {...props}><ToggleButton id="a">A</ToggleButton></ToggleButtonGroup>);
      const found = { group: [...screen.getByRole('radiogroup').classList].sort(), button: screen.getByRole('radio').className, attribute: screen.getByRole('radiogroup').hasAttribute('variant') };
      cleanup();
      return found;
    };
    const plain = group({});
    const joined = group({ variant: 'joined' });
    expect(plain.group).toEqual(['abmex-ToggleButtonGroup', 'gap-1', 'inline-flex', 'orientation-vertical:flex-col']);
    expect(joined.group).toContain('*:rounded-none');
    expect(joined.group).not.toContain('gap-1');
    expect(joined.button).toBe(plain.button);
    expect(joined.attribute).toBe(false);
    expect(group({ variant: 'joined', unstyled: true }).group).toEqual(['abmex-ToggleButtonGroup']);
  });
});
