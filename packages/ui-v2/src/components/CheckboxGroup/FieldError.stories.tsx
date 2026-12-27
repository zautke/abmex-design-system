import preview from '@abmex/storybook/preview';
import { CheckboxGroupFieldError } from '../../contract/__tests__/parts/CheckboxGroup';
import { Checkbox } from '../Checkbox/Checkbox';
import { CheckboxGroup } from './CheckboxGroup';

// CheckboxGroup.FieldError renders inside a CheckboxGroup and shows while the group is invalid.
const meta = preview.meta({
  title: 'ABMEX/UI-v2/CheckboxGroup/FieldError',
  component: CheckboxGroupFieldError,
  args: { children: 'Choose at least one topic.' },
  argTypes: { className: { control: false }, style: { control: false } },
  render: (args) => (
    <CheckboxGroup isInvalid>
      <CheckboxGroup.Label>Email me about</CheckboxGroup.Label>
      <Checkbox value="replies">Replies</Checkbox>
      <Checkbox value="mentions">Mentions</Checkbox>
      <CheckboxGroup.FieldError {...args} />
    </CheckboxGroup>
  ),
});

export const Default = meta.story({});
