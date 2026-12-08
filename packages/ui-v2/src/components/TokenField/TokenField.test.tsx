// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render } from '@testing-library/react';
import { expectAnatomy } from '../../contract/__tests__/anatomy';
import { TokenField } from './index';
import manifest from './TokenField.manifest.json';

afterEach(cleanup);

describe('TokenField (compound on RAC TokenField)', () => {
  it('renders label, input and description with RAC wiring; the input is labelled', () => {
    const { container } = render(
      <TokenField>
        <TokenField.Label>Recipients</TokenField.Label>
        <TokenField.Input>{(segment) => <TokenField.Token>{String((segment as { text?: string }).text ?? '')}</TokenField.Token>}</TokenField.Input>
        <TokenField.Description>Type a name.</TokenField.Description>
      </TokenField>,
    );
    const slots = expectAnatomy(container, manifest);
    for (const slot of ['token-field', 'token-field-label', 'token-field-input', 'token-field-description']) expect(slots).toContain(slot);
    const input = container.querySelector('[data-slot="token-field-input"]')!;
    expect(input.getAttribute('aria-labelledby') ?? input.querySelector('[aria-labelledby]')?.getAttribute('aria-labelledby')).toBeTruthy();
  });
});
