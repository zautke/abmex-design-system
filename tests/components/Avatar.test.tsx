// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { Avatar } from '../../packages/ui/src/components/Avatar';
import { OrphanPartError } from '../../packages/ui/src/internal/part';

afterEach(cleanup);
const slot = (c: HTMLElement, s: string) => c.querySelector<HTMLElement>(`[data-slot="${s}"]`);

describe('Avatar', () => {
  it('shows the fallback while the image loads, then the image', () => {
    const onStatusChange = vi.fn();
    const { container } = render(<Avatar><Avatar.Image src="/a.png" alt="Ada" onStatusChange={onStatusChange} /><Avatar.Fallback>AL</Avatar.Fallback></Avatar>);
    expect(slot(container, 'avatar')).toBeTruthy();
    const img = slot(container, 'avatar-image') as HTMLImageElement;
    expect(img.hidden).toBe(true);
    expect(slot(container, 'avatar-fallback')!.textContent).toBe('AL');
    fireEvent.load(img);
    expect(img.hidden).toBe(false);
    expect(screen.getByRole('img', { name: 'Ada' })).toBe(img);
    expect(slot(container, 'avatar-fallback')).toBeNull();
    expect(onStatusChange.mock.calls.map(call => call[0])).toEqual(['loading', 'loaded']);
  });
  it('keeps the fallback on error and with no src', () => {
    const { container } = render(<Avatar><Avatar.Image src="/x.png" alt="" /><Avatar.Fallback>X</Avatar.Fallback></Avatar>);
    fireEvent.error(slot(container, 'avatar-image')!);
    expect(slot(container, 'avatar-fallback')).toBeTruthy();
    cleanup();
    const second = render(<Avatar><Avatar.Image alt="" /><Avatar.Fallback>Y</Avatar.Fallback></Avatar>).container;
    expect(slot(second, 'avatar-fallback')!.textContent).toBe('Y');
  });
  it('as, unstyled and slotProps work on root and parts', () => {
    const { container } = render(<Avatar as="div" unstyled slotProps={{ root: { title: 't' } }}><Avatar.Fallback className="f">F</Avatar.Fallback></Avatar>);
    const root = slot(container, 'avatar')!;
    expect(root.tagName).toBe('DIV');
    expect(root.className).toBe('');
    expect(root.title).toBe('t');
    expect(slot(container, 'avatar-fallback')!.className).toBe('f');
    cleanup();
    expect(slot(render(<Avatar><Avatar.Fallback /></Avatar>).container, 'avatar')!.className).toContain('rounded-full');
  });
  it('a part outside Avatar throws', () => {
    expect(() => render(<Avatar.Fallback />)).toThrow(OrphanPartError);
  });
});
