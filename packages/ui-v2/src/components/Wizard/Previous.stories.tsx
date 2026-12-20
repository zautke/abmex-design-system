import preview from '@abmex/storybook/preview';
import { WizardPrevious } from '../../contract/__tests__/parts/Wizard';
import { Wizard } from './Wizard';

// Wizard.Previous renders inside a Wizard and moves to the previous step.
const meta = preview.meta({
  title: 'ABMEX/UI-v2/Wizard/Previous',
  component: WizardPrevious,
  args: { children: 'Back', variant: 'outline', size: 'md', isDisabled: false },
  argTypes: { className: { control: false }, style: { control: false }, variant: { control: 'inline-radio', options: ['solid', 'outline', 'ghost'] }, size: { control: 'inline-radio', options: ['sm', 'md', 'lg'] } },
  render: (args) => (
    <Wizard aria-label="Workspace setup" className="max-w-96">
      <Wizard.StepList>
        <Wizard.Step id="account">1. Account</Wizard.Step>
        <Wizard.Step id="team">2. Team</Wizard.Step>
        <Wizard.Step id="done">3. Done</Wizard.Step>
      </Wizard.StepList>
      <Wizard.Panels>
        <Wizard.Panel id="account">Create your account.</Wizard.Panel>
        <Wizard.Panel id="team">Invite your team.</Wizard.Panel>
        <Wizard.Panel id="done">You are all set.</Wizard.Panel>
      </Wizard.Panels>
      <div className="flex gap-2">
        <Wizard.Previous {...args} />
        <Wizard.Next>Continue</Wizard.Next>
      </div>
    </Wizard>
  ),
});

export const Default = meta.story({});
