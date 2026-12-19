// @vitest-environment jsdom
// Independent audit G1: the RAC contexts ui-v2 exports are the objects its components read.
import { cleanup, render, screen } from '@testing-library/react';
import * as RAC from 'react-aria-components';
import { afterEach, describe, expect, it } from 'vitest';
import { Button, ButtonContext, DEFAULT_SLOT, useSlottedContext } from '../../index';

afterEach(cleanup);

describe('Button and ButtonContext', () => {
  it('ButtonContext is the RAC object', () => {
    expect(ButtonContext).toBe(RAC.ButtonContext);
  });

  it('an ABMEX Button reads props from ButtonContext', () => {
    render(
      <ButtonContext.Provider value={{ isDisabled: true, 'aria-label': 'From context' }}>
        <Button>Save</Button>
      </ButtonContext.Provider>,
    );
    const button = screen.getByRole<HTMLButtonElement>('button', { name: 'From context' });
    expect(button.disabled).toBe(true);
    expect(button.classList.contains('abmex-Button')).toBe(true);
  });

  it('a slotted ABMEX Button reads the props of its slot, an unslotted one the default slot', () => {
    render(
      <ButtonContext.Provider value={{ slots: { [DEFAULT_SLOT]: { 'aria-label': 'Default' }, remove: { 'aria-label': 'Remove', isDisabled: true } } }}>
        <Button>One</Button>
        <Button slot="remove">Two</Button>
      </ButtonContext.Provider>,
    );
    expect(screen.getByRole<HTMLButtonElement>('button', { name: 'Default' }).disabled).toBe(false);
    const slotted = screen.getByRole<HTMLButtonElement>('button', { name: 'Remove' });
    expect(slotted.disabled).toBe(true);
    expect(slotted.getAttribute('slot')).toBe('remove');
  });

  it('negative: a slot the context does not provide throws, as in RAC', () => {
    const error = console.error;
    console.error = () => {};
    try {
      expect(() => render(<ButtonContext.Provider value={{ slots: { remove: {} } }}><Button slot="other">x</Button></ButtonContext.Provider>)).toThrow(/slot/i);
    } finally {
      console.error = error;
    }
  });

  it('useSlottedContext reads the exported context', () => {
    function Probe() {
      return <span>{String(useSlottedContext(ButtonContext, 'remove')?.['aria-label'])}</span>;
    }
    render(<ButtonContext.Provider value={{ slots: { remove: { 'aria-label': 'Remove' } } }}><Probe /></ButtonContext.Provider>);
    expect(screen.getByText('Remove').tagName).toBe('SPAN');
  });
});
