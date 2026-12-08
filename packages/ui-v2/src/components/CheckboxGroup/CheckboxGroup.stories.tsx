import preview from '@abmex/storybook/preview';
import { fn } from 'storybook/test';
import { Checkbox } from '../Checkbox/Checkbox';
import { CheckboxGroup } from './CheckboxGroup';

const meta = preview.meta({
  title: 'ABMEX/UI-v2/CheckboxGroup',
  component: CheckboxGroup,
  args: { defaultValue: ['replies'], isDisabled: false, unstyled: false, onChange: fn() },
  argTypes: { isInvalid: { control: 'boolean' }, value: { control: false }, className: { control: false }, style: { control: false }, children: { control: false } },
  render: (args) => (
    <CheckboxGroup {...args}>
      <CheckboxGroup.Label>Email me about</CheckboxGroup.Label>
      <Checkbox value="replies">Replies</Checkbox>
      <Checkbox value="mentions">Mentions</Checkbox>
      <Checkbox value="digest">Weekly digest</Checkbox>
      <CheckboxGroup.Description>You can unsubscribe from any email.</CheckboxGroup.Description>
    </CheckboxGroup>
  ),
});

export const Default = meta.story({});
