// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import { createRef } from 'react';
import { Input, Label } from '@abmex/ui';

afterEach(cleanup);

describe('Label', () => {
  it('standalone, is a native label that names a control through htmlFor', () => {
    render(<><Label htmlFor="x">Name</Label><input id="x" /></>);
    const label = screen.getByText('Name');
    expect(label.tagName).toBe('LABEL');
    expect(label.getAttribute('data-slot')).toBe('label');
    expect(screen.getByLabelText('Name').id).toBe('x');
  });

  it('exposes size and variant as data-* and forwards ref', () => {
    const ref = createRef<HTMLLabelElement>();
    render(<Label ref={ref} size="lg" variant="error">Name</Label>);
    const label = screen.getByText('Name');
    expect(ref.current).toBe(label);
    expect(label.getAttribute('data-size')).toBe('lg');
    expect(label.getAttribute('data-variant')).toBe('error');
    expect(label.hasAttribute('data-invalid')).toBe(true);
  });

  it('inside a form root takes the root slot prefix and mirrors its states', () => {
    render(<Input disabled required><Input.Label>Email</Input.Label><Input.Control /></Input>);
    const label = screen.getByText('Email').closest('label')!;
    expect(label.getAttribute('data-slot')).toBe('input-label');
    expect(label.hasAttribute('data-disabled')).toBe(true);
    expect(label.hasAttribute('data-required')).toBe(true);
  });

  it('honours as, unstyled, className and slotProps', () => {
    render(<Label as="label" unstyled className="mine" slotProps={{ root: state => ({ title: state.size }) }}>Name</Label>);
    const label = screen.getByText('Name');
    expect(label.className).toBe('mine');
    expect(label.getAttribute('title')).toBe('md');
  });

  it('inherits unstyled from its root', () => {
    render(<Input unstyled><Input.Label>Email</Input.Label><Input.Control /></Input>);
    expect(screen.getByText('Email').closest('label')!.className).toBe('');
  });
});
