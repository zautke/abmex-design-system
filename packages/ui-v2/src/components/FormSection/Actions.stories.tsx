import preview from '@abmex/storybook/preview';
import { Button } from '../Button/Button';
import { FormSectionActions } from '../../contract/__tests__/parts/FormSection';
import { FormSection } from './FormSection';

// FormSection.Actions renders only inside a FormSection.
const meta = preview.meta({
  title: 'ABMEX/UI-v2/FormSection/Actions',
  component: FormSectionActions,
  args: {},
  argTypes: { className: { control: false }, style: { control: false }, children: { control: false } },
  render: (args) => (
    <FormSection>
      <FormSection.Title>Profile</FormSection.Title>
      <FormSection.Actions {...args}>
        <Button variant="ghost">Cancel</Button>
        <Button>Save</Button>
      </FormSection.Actions>
    </FormSection>
  ),
});

export const Default = meta.story({});
