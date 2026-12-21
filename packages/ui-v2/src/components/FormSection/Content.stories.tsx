import preview from '@abmex/storybook/preview';
import { TextField } from '../TextField/TextField';
import { FormSectionContent } from '../../contract/__tests__/parts/FormSection';
import { FormSection } from './FormSection';

// FormSection.Content renders only inside a FormSection.
const meta = preview.meta({
  title: 'ABMEX/UI-v2/FormSection/Content',
  component: FormSectionContent,
  args: {},
  argTypes: { className: { control: false }, style: { control: false }, children: { control: false } },
  render: (args) => (
    <FormSection>
      <FormSection.Title>Profile</FormSection.Title>
      <FormSection.Content {...args}>
        <TextField><TextField.Label>Display name</TextField.Label><TextField.Input /></TextField>
        <TextField><TextField.Label>Website</TextField.Label><TextField.Input /></TextField>
      </FormSection.Content>
    </FormSection>
  ),
});

export const Default = meta.story({});
