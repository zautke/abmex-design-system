// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import { createRef } from 'react';
import { FormSection, Input } from '@abmex/ui';

afterEach(cleanup);

function Profile(props: { disabled?: boolean; unstyled?: boolean }) {
  return (
    <FormSection {...props}>
      <FormSection.Title>Profile</FormSection.Title>
      <FormSection.Description>Shown on your public page.</FormSection.Description>
      <FormSection.Content><Input><Input.Label>Name</Input.Label><Input.Control /></Input></FormSection.Content>
      <FormSection.Actions><button type="submit">Save profile</button></FormSection.Actions>
    </FormSection>
  );
}

describe('FormSection', () => {
  it('is a fieldset named by its title and described by its description', () => {
    render(<Profile />);
    const group = screen.getByRole('group', { name: 'Profile' });
    expect(group.tagName).toBe('FIELDSET');
    expect(group.getAttribute('data-slot')).toBe('form-section');
    const described = document.getElementById(group.getAttribute('aria-describedby') ?? '');
    expect(described?.textContent).toBe('Shown on your public page.');
    expect(screen.getByText('Profile').tagName).toBe('LEGEND');
  });

  it('marks every part with data-slot', () => {
    const { container } = render(<Profile />);
    for (const part of ['form-section-title', 'form-section-description', 'form-section-content', 'form-section-actions']) {
      expect(container.querySelector(`[data-slot="${part}"]`)).not.toBeNull();
    }
  });

  it('disables every control inside it', () => {
    render(<Profile disabled />);
    const group = screen.getByRole<HTMLFieldSetElement>('group');
    expect(group.disabled).toBe(true);
    expect(group.hasAttribute('data-disabled')).toBe(true);
    expect(screen.getByRole('button', { name: 'Save profile' }).matches(':disabled')).toBe(true);
  });

  it('forwards ref and honours unstyled and slotProps', () => {
    const ref = createRef<HTMLFieldSetElement>();
    render(<FormSection ref={ref} unstyled className="mine" slotProps={{ root: state => ({ title: String(state.disabled) }) }}><FormSection.Title>T</FormSection.Title></FormSection>);
    const group = screen.getByRole('group');
    expect(ref.current).toBe(group);
    expect(group.className).toBe('mine');
    expect(group.getAttribute('title')).toBe('false');
    expect(screen.getByText('T').className).toBe('');
  });

  it('has no aria-describedby without a description', () => {
    render(<FormSection><FormSection.Title>T</FormSection.Title></FormSection>);
    expect(screen.getByRole('group').hasAttribute('aria-describedby')).toBe(false);
  });

  it('throws a named error for a part outside its root', () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    expect(() => render(<FormSection.Title>T</FormSection.Title>)).toThrow(/FormSection\.Title.*ABMEX_ORPHAN_PART/);
    vi.restoreAllMocks();
  });
});
