// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { createRef, useState } from 'react';
import type { Ref } from 'react';
import { RadioGroup } from '@abmex/ui';

afterEach(cleanup);

const Box = ({ ref, ...props }: Record<string, unknown> & { ref?: Ref<HTMLDivElement> }) => <div ref={ref} data-box="" {...props} />;

const plans = [
  <RadioGroup.Item key="d" value="day">Daily</RadioGroup.Item>,
  <RadioGroup.Item key="w" value="week">Weekly</RadioGroup.Item>,
  <RadioGroup.Item key="m" value="month">Monthly</RadioGroup.Item>,
];

describe('RadioGroup', () => {
  it('renders a radiogroup named by its label with one radio per item', () => {
    const { container } = render(<RadioGroup><RadioGroup.Label>Plan</RadioGroup.Label>{plans}</RadioGroup>);
    const group = screen.getByRole('radiogroup', { name: 'Plan' });
    expect(group.getAttribute('data-slot')).toBe('radio-group');
    expect(screen.getAllByRole('radio')).toHaveLength(3);
    expect(screen.getByRole('radio', { name: 'Weekly' })).toBeTruthy();
    for (const part of ['radio-group-label', 'radio-group-item', 'radio-group-item-label', 'radio-group-item-control', 'radio-group-item-indicator']) {
      expect(container.querySelector(`[data-slot="${part}"]`)).not.toBeNull();
    }
  });

  it('is uncontrolled with defaultValue', () => {
    const change = vi.fn();
    render(<RadioGroup aria-label="Plan" defaultValue="day" onValueChange={change}>{plans}</RadioGroup>);
    expect(screen.getByRole<HTMLInputElement>('radio', { name: 'Daily' }).checked).toBe(true);
    fireEvent.click(screen.getByRole('radio', { name: 'Monthly' }));
    expect(change).toHaveBeenCalledWith('month');
    expect(screen.getByRole<HTMLInputElement>('radio', { name: 'Monthly' }).checked).toBe(true);
  });

  it('is controlled with value', () => {
    function Controlled() {
      const [value, setValue] = useState<string | null>('week');
      return <><RadioGroup aria-label="Plan" value={value} onValueChange={setValue}>{plans}</RadioGroup><output>{value}</output></>;
    }
    render(<Controlled />);
    fireEvent.click(screen.getByRole('radio', { name: 'Daily' }));
    expect(screen.getByRole('status').textContent).toBe('day');
  });

  it('keeps one tab stop at the selected item and moves selection with arrow keys', () => {
    render(<RadioGroup aria-label="Plan" defaultValue="week">{plans}</RadioGroup>);
    const [day, week, month] = screen.getAllByRole<HTMLInputElement>('radio');
    expect([day.tabIndex, week.tabIndex, month.tabIndex]).toEqual([-1, 0, -1]);
    act(() => week.focus());
    fireEvent.keyDown(week, { key: 'ArrowDown' });
    expect(month.checked).toBe(true);
    expect(document.activeElement).toBe(month);
  });

  it('forwards the root ref to the group and an item ref to its input', () => {
    const root = createRef<HTMLDivElement>();
    const item = createRef<HTMLInputElement>();
    render(<RadioGroup ref={root} aria-label="Plan"><RadioGroup.Item value="a" ref={item}>A</RadioGroup.Item></RadioGroup>);
    expect(root.current).toBe(screen.getByRole('radiogroup'));
    expect(item.current).toBe(screen.getByRole('radio'));
  });

  it('mirrors states as data-* and does not change while read-only', () => {
    const change = vi.fn();
    render(<RadioGroup aria-label="Plan" readOnly invalid required onValueChange={change}>{plans}</RadioGroup>);
    const group = screen.getByRole('radiogroup');
    for (const attr of ['data-readonly', 'data-invalid', 'data-required']) expect(group.hasAttribute(attr)).toBe(true);
    fireEvent.click(screen.getByRole('radio', { name: 'Daily' }));
    expect(change).not.toHaveBeenCalled();
  });

  it('disables one item or the whole group', () => {
    const view = render(<RadioGroup aria-label="Plan"><RadioGroup.Item value="a" disabled>A</RadioGroup.Item><RadioGroup.Item value="b">B</RadioGroup.Item></RadioGroup>);
    expect(screen.getByRole<HTMLInputElement>('radio', { name: 'A' }).disabled).toBe(true);
    expect(screen.getByRole<HTMLInputElement>('radio', { name: 'B' }).disabled).toBe(false);
    view.unmount();
    render(<RadioGroup aria-label="Plan" disabled>{plans}</RadioGroup>);
    for (const radio of screen.getAllByRole<HTMLInputElement>('radio')) expect(radio.disabled).toBe(true);
    expect(screen.getByRole('radiogroup').hasAttribute('data-disabled')).toBe(true);
  });

  it('follows orientation', () => {
    render(<RadioGroup aria-label="Plan" orientation="horizontal">{plans}</RadioGroup>);
    expect(screen.getByRole('radiogroup').getAttribute('aria-orientation')).toBe('horizontal');
  });

  it('links the group description and error', () => {
    render(<RadioGroup invalid><RadioGroup.Label>Plan</RadioGroup.Label>{plans}<RadioGroup.Description>Billed monthly</RadioGroup.Description><RadioGroup.Error>Pick a plan</RadioGroup.Error></RadioGroup>);
    const group = screen.getByRole('radiogroup');
    const described = (group.getAttribute('aria-describedby') ?? '').split(' ').map(id => document.getElementById(id)?.textContent);
    expect(described).toContain('Pick a plan');
  });

  it('submits the selected value with a form', () => {
    const { container } = render(<form><RadioGroup aria-label="Plan" name="plan" defaultValue="month">{plans}</RadioGroup></form>);
    expect(new FormData(container.querySelector('form')!).get('plan')).toBe('month');
  });

  it('honours as, unstyled and slotProps, and passes unstyled to items', () => {
    const { container } = render(<RadioGroup aria-label="Plan" as={Box} unstyled slotProps={{ root: state => ({ title: String(state.disabled) }) }}>{plans}</RadioGroup>);
    const group = screen.getByRole('radiogroup');
    expect(group.hasAttribute('data-box')).toBe(true);
    expect(group.getAttribute('title')).toBe('false');
    expect(group.className).toBe('');
    expect(container.querySelector('[data-slot="radio-group-item-control"]')!.className).toBe('');
  });

  it('throws a named error for an item outside its root', () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    expect(() => render(<RadioGroup.Item value="a">A</RadioGroup.Item>)).toThrow(/RadioGroup\.Item.*ABMEX_ORPHAN_PART/);
    vi.restoreAllMocks();
  });
});
