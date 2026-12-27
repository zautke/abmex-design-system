import preview from '@abmex/storybook/preview';
import { CheckboxGroupDescription } from '../../contract/__tests__/parts/CheckboxGroup';
import { Checkbox } from '../Checkbox/Checkbox';
import { CheckboxGroup } from './CheckboxGroup';

// CheckboxGroup.Description renders inside a CheckboxGroup, which it describes.
const meta = preview.meta({
  title: 'ABMEX/UI-v2/CheckboxGroup/Description',
  component: CheckboxGroupDescription,
  args: { children: 'You can unsubscribe from any email.', tone: 'muted', size: 'sm' },
  argTypes: { tone: { control: 'inline-radio', options: ['inherit', 'muted', 'strong'] }, size: { control: 'inline-radio', options: ['inherit', 'sm', 'md', 'lg'] }, className: { control: false }, style: { control: false } },
  render: (args) => (
    <CheckboxGroup defaultValue={['replies']}>
      <CheckboxGroup.Label>Email me about</CheckboxGroup.Label>
      <Checkbox value="replies">Replies</Checkbox>
      <Checkbox value="mentions">Mentions</Checkbox>
      <CheckboxGroup.Description {...args} />
    </CheckboxGroup>
  ),
});

export const Default = meta.story({});
