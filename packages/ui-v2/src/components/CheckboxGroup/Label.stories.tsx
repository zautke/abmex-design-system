import preview from '@abmex/storybook/preview';
import { CheckboxGroupLabel } from '../../contract/__tests__/parts/CheckboxGroup';
import { Checkbox } from '../Checkbox/Checkbox';
import { CheckboxGroup } from './CheckboxGroup';

// CheckboxGroup.Label renders inside a CheckboxGroup and names it.
const meta = preview.meta({
  title: 'ABMEX/UI-v2/CheckboxGroup/Label',
  component: CheckboxGroupLabel,
  args: { children: 'Email me about' },
  argTypes: { className: { control: false }, style: { control: false } },
  render: (args) => (
    <CheckboxGroup defaultValue={['replies']}>
      <CheckboxGroup.Label {...args} />
      <Checkbox value="replies">Replies</Checkbox>
      <Checkbox value="mentions">Mentions</Checkbox>
    </CheckboxGroup>
  ),
});

export const Default = meta.story({});
