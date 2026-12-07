// @vitest-environment jsdom
import { afterEach, expect, it } from 'vitest';
import { cleanup, render, screen, fireEvent } from '@testing-library/react';
import { createRef } from 'react';
import { Input } from '../../../packages/ui/src/components/form';
afterEach(cleanup);
it('smoke', () => {
  const ref = createRef<HTMLInputElement>();
  const { container } = render(<Input ref={ref} invalid required placeholder="p"><Input.Label>Email</Input.Label><Input.Control /><Input.Description>Help</Input.Description><Input.Error>Bad</Input.Error></Input>);
  require("fs").writeFileSync("/private/tmp/claude-503/-Volumes-FLOUNDER-dev-abmex-design-system/f2773fba-32b5-4c7b-b2ed-9c93382d2e16/scratchpad/out.html", container.innerHTML);
  const input = screen.getByLabelText('Email');
  expect(ref.current).toBe(input);
  fireEvent.change(input, { target: { value: 'x' } });
});
