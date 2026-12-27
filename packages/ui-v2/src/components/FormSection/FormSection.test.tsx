// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import { createRef, useState } from 'react';
import { userEvent } from '@testing-library/user-event';
import { DEFAULT_SLOT } from 'react-aria-components/slots';
import { SliderContext } from 'react-aria-components/Slider';
import { expectAnatomy } from '../../contract/__tests__/anatomy';
import { ORPHAN_PART } from '../../contract/contract';
import { Slider } from '../Slider/Slider';
import { TextField } from '../TextField/TextField';
import { FormSection } from './index';
import manifest from './FormSection.manifest.json';

afterEach(cleanup);

function Section(props: { disabled?: boolean; unstyled?: boolean }) {
  return (
    <FormSection {...props}>
      <FormSection.Title>Profile</FormSection.Title>
      <FormSection.Description>Shown on your public page.</FormSection.Description>
      <FormSection.Content><input aria-label="Name" /></FormSection.Content>
      <FormSection.Actions><button type="button">Save</button></FormSection.Actions>
    </FormSection>
  );
}

describe('FormSection (structural compound, native fieldset)', () => {
  it('renders every part with its data-slot; the legend names the group and the description describes it', () => {
    const { container } = render(<Section />);
    expectAnatomy(container, manifest, { all: true });
    const group = screen.getByRole('group', { name: 'Profile' });
    expect(group.tagName).toBe('FIELDSET');
    const description = screen.getByText('Shown on your public page.');
    expect(group.getAttribute('aria-describedby')).toBe(description.id);
  });

  it('sets no aria-describedby without a Description', () => {
    render(<FormSection><FormSection.Title>T</FormSection.Title></FormSection>);
    expect(screen.getByRole('group', { name: 'T' }).hasAttribute('aria-describedby')).toBe(false);
  });

  it('disabled disables the native controls inside and mirrors data-disabled', () => {
    render(<Section disabled />);
    const group = screen.getByRole('group', { name: 'Profile' }) as HTMLFieldSetElement;
    expect(group.disabled).toBe(true);
    expect(group.dataset.disabled).toBe('true');
    expect((screen.getByRole('textbox', { name: 'Name' }) as HTMLInputElement).matches(':disabled')).toBe(true);
  });

  it('disabled reaches RAC controls that are not native (Slider) through their contexts, keeping their own props', () => {
    render(
      <FormSection disabled>
        <FormSection.Title>Volume</FormSection.Title>
        <FormSection.Content>
          <Slider aria-label="Level" defaultValue={30}><Slider.Track><Slider.Thumb /></Slider.Track></Slider>
          <TextField defaultValue="x"><TextField.Label>Name</TextField.Label><TextField.Input /></TextField>
        </FormSection.Content>
      </FormSection>,
    );
    const slider = screen.getByRole('slider', { name: 'Level' }) as HTMLInputElement;
    expect(slider.disabled).toBe(true);
    expect(slider.closest('[data-slot="slider"]')?.hasAttribute('data-disabled')).toBe(true);
    expect(screen.getByRole('textbox', { name: 'Name' }).closest('[data-slot="text-field"]')?.hasAttribute('data-disabled')).toBe(true);
  });

  it('an enabled section hands nothing to RAC controls', () => {
    render(<FormSection><FormSection.Content><Slider aria-label="Level" defaultValue={30}><Slider.Track><Slider.Thumb /></Slider.Track></Slider></FormSection.Content></FormSection>);
    expect((screen.getByRole('slider', { name: 'Level' }) as HTMLInputElement).disabled).toBe(false);
  });

  it('toggling disabled keeps the fields mounted, so typed input survives', async () => {
    function Toggle() {
      const [off, setOff] = useState(false);
      return (
        <>
          <button type="button" onClick={() => setOff((v) => !v)}>toggle</button>
          <FormSection disabled={off}><FormSection.Content><TextField defaultValue=""><TextField.Label>Name</TextField.Label><TextField.Input /></TextField></FormSection.Content></FormSection>
        </>
      );
    }
    render(<Toggle />);
    await userEvent.type(screen.getByRole('textbox', { name: 'Name' }), 'Ada');
    await userEvent.click(screen.getByRole('button', { name: 'toggle' }));
    expect((screen.getByRole('textbox', { name: 'Name' }) as HTMLInputElement).value).toBe('Ada');
    await userEvent.click(screen.getByRole('button', { name: 'toggle' }));
    expect((screen.getByRole('textbox', { name: 'Name' }) as HTMLInputElement).value).toBe('Ada');
  });

  it('keeps an outer provider\'s symbol DEFAULT_SLOT when disabling', () => {
    render(
      <SliderContext.Provider value={{ slots: { [DEFAULT_SLOT]: {} } }}>
        <FormSection disabled><FormSection.Content><Slider aria-label="Level" defaultValue={30}><Slider.Track><Slider.Thumb /></Slider.Track></Slider></FormSection.Content></FormSection>
      </SliderContext.Provider>,
    );
    expect((screen.getByRole('slider', { name: 'Level' }) as HTMLInputElement).disabled).toBe(true);
  });

  it('keeps an explicit Description id and points aria-describedby at it', () => {
    render(<FormSection><FormSection.Title>T</FormSection.Title><FormSection.Description id="section-help">Help</FormSection.Description></FormSection>);
    expect(screen.getByText('Help').id).toBe('section-help');
    expect(screen.getByRole('group', { name: 'T' }).getAttribute('aria-describedby')).toBe('section-help');
  });

  it('unstyled on the root reaches every part; identity classes stay; ref reaches the fieldset', () => {
    const ref = createRef<HTMLFieldSetElement>();
    const { container } = render(<FormSection unstyled ref={ref} className="mine"><FormSection.Title>T</FormSection.Title></FormSection>);
    expect(ref.current?.className).toBe('abmex-FormSection mine');
    expect(container.querySelector('legend')?.className).toBe('abmex-FormSection-Title');
  });

  it('a part outside the root throws OrphanPartError (CF-15)', () => {
    expect(() => render(<FormSection.Title>Alone</FormSection.Title>)).toThrow(expect.objectContaining({ code: ORPHAN_PART }));
  });
});
