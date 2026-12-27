import preview from '@abmex/storybook/preview';
import { FormSectionDescription } from '../../contract/__tests__/parts/FormSection';
import { FormSection } from './FormSection';

// FormSection.Description renders only inside a FormSection.
const meta = preview.meta({
  title: 'ABMEX/UI-v2/FormSection/Description',
  component: FormSectionDescription,
  args: { children: 'Shown on your public page.' },
  argTypes: { className: { control: false }, style: { control: false }, children: { control: false } },
  render: (args) => (
    <FormSection>
      <FormSection.Title>Profile</FormSection.Title>
      <FormSection.Description {...args} />
    </FormSection>
  ),
});

export const Default = meta.story({});
