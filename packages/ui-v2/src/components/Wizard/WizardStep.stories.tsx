import preview from '@abmex/storybook/preview';
import { WizardStep } from '../../contract/__tests__/parts/Wizard';
import { Wizard } from './Wizard';

// Wizard.Step renders only inside a Wizard.StepList; the controls drive the second step.
const meta = preview.meta({
  title: 'ABMEX/UI-v2/Wizard/WizardStep',
  component: WizardStep,
  args: { id: 'team', children: '2. Team', isDisabled: false },
  argTypes: { className: { control: false }, style: { control: false }, render: { control: false } },
  render: (args) => (
    <Wizard aria-label="Workspace setup" className="max-w-96">
      <Wizard.StepList>
        <Wizard.Step id="account">1. Account</Wizard.Step>
        <Wizard.Step {...args} />
        <Wizard.Step id="done">3. Done</Wizard.Step>
      </Wizard.StepList>
      <Wizard.Panels>
        <Wizard.Panel id="account">Create your account.</Wizard.Panel>
        <Wizard.Panel id="team">Invite your team.</Wizard.Panel>
        <Wizard.Panel id="done">You are all set.</Wizard.Panel>
      </Wizard.Panels>
      <div className="flex gap-2">
        <Wizard.Previous>Back</Wizard.Previous>
        <Wizard.Next>Continue</Wizard.Next>
      </div>
    </Wizard>
  ),
});

export const Default = meta.story({});
