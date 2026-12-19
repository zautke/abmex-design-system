import preview from '@abmex/storybook/preview';
import { fn } from 'storybook/test';
import { Wizard } from './Wizard';

const meta = preview.meta({
  title: 'ABMEX/UI-v2/Wizard',
  component: Wizard,
  args: { 'aria-label': 'Workspace setup', unstyled: false, onSelectionChange: fn() },
  argTypes: { selectedKey: { control: false }, className: { control: false }, style: { control: false }, children: { control: false } },
  render: (args) => (
    <Wizard {...args} className="max-w-96">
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
        <Wizard.Previous>Back</Wizard.Previous>
        <Wizard.Next>Continue</Wizard.Next>
      </div>
    </Wizard>
  ),
});

export const Default = meta.story({});
