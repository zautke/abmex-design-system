import preview from '@abmex/storybook/preview';
import { Button } from '../Button/Button';
import { Checkbox } from '../Checkbox/Checkbox';
import { TextField } from '../TextField/TextField';
import { FormSection } from './FormSection';

const meta = preview.meta({
  title: 'ABMEX/UI-v2/FormSection',
  component: FormSection,
  args: { disabled: false, unstyled: false },
  argTypes: {
    className: { control: false },
    style: { control: false },
    children: { control: false },
  },
  render: (args) => (
    <FormSection {...args}>
      <FormSection.Title>Profile</FormSection.Title>
      <FormSection.Description>Shown on your public page.</FormSection.Description>
      <FormSection.Content>
        <TextField>
          <TextField.Label>Display name</TextField.Label>
          <TextField.Input placeholder="Ada Lovelace" />
        </TextField>
        <TextField>
          <TextField.Label>Website</TextField.Label>
          <TextField.Input placeholder="https://example.com" />
        </TextField>
      </FormSection.Content>
      <FormSection.Actions>
        <Button variant="ghost">Cancel</Button>
        <Button>Save</Button>
      </FormSection.Actions>
    </FormSection>
  ),
});

export const Default = meta.story({});
export const Disabled = meta.story({ args: { disabled: true } });
export const Unstyled = meta.story({ args: { unstyled: true } });

/** Second composition: no description or actions, checkboxes as the content. */
export const Preferences = meta.story({
  render: (args) => (
    <FormSection {...args}>
      <FormSection.Title>Notifications</FormSection.Title>
      <FormSection.Content>
        <Checkbox defaultSelected>Email me about replies</Checkbox>
        <Checkbox>Email me a weekly digest</Checkbox>
      </FormSection.Content>
    </FormSection>
  ),
});
