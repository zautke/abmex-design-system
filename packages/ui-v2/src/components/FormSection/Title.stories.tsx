import preview from '@abmex/storybook/preview';
import { TextField } from '../TextField/TextField';
import { FormSectionTitle } from '../../contract/__tests__/parts/FormSection';
import { FormSection } from './FormSection';

// FormSection.Title renders only inside a FormSection.
const meta = preview.meta({
  title: 'ABMEX/UI-v2/FormSection/Title',
  component: FormSectionTitle,
  args: { children: 'Profile' },
  argTypes: { className: { control: false }, style: { control: false }, children: { control: false } },
  render: (args) => (
    <FormSection>
      <FormSection.Title {...args} />
      <FormSection.Content><TextField><TextField.Label>Display name</TextField.Label><TextField.Input /></TextField></FormSection.Content>
    </FormSection>
  ),
});

export const Default = meta.story({});
