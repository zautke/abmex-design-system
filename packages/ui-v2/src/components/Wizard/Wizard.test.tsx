// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { OrphanPartError } from '../../contract/contract';
import { expectAnatomy } from '../../contract/__tests__/anatomy';
import { Wizard } from './index';
import manifest from './Wizard.manifest.json';

afterEach(cleanup);

describe('Wizard (compound on RAC Wizard)', () => {
  it('Next and Previous are ABMEX Buttons in RAC slots; RAC moves between panels', async () => {
    const user = userEvent.setup();
    const { container } = render(
      <Wizard aria-label="Setup">
        <Wizard.StepList>
          <Wizard.Step id="account">Account</Wizard.Step>
          <Wizard.Step id="team">Team</Wizard.Step>
        </Wizard.StepList>
        <Wizard.Panels>
          <Wizard.Panel id="account">Create your account.</Wizard.Panel>
          <Wizard.Panel id="team">Invite your team.</Wizard.Panel>
        </Wizard.Panels>
        <Wizard.Previous>Back</Wizard.Previous>
        <Wizard.Next>Continue</Wizard.Next>
      </Wizard>,
    );
    expectAnatomy(container, manifest);
    expect(screen.getByText('Create your account.')).toBeTruthy();
    await user.click(container.querySelector<HTMLElement>('[data-slot="wizard-next"]')!);
    expect(screen.getByText('Invite your team.')).toBeTruthy();
    await user.click(container.querySelector<HTMLElement>('[data-slot="wizard-previous"]')!);
    expect(screen.getByText('Create your account.')).toBeTruthy();
  });

  it('a part outside its root throws OrphanPartError (CF-15)', () => {
    const quiet = vi.spyOn(console, 'error').mockImplementation(() => {});
    expect(() => render(<Wizard.Next>x</Wizard.Next>)).toThrow(OrphanPartError);
    quiet.mockRestore();
  });
});
