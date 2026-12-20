import preview from '@abmex/storybook/preview';
import { SearchComboBoxStatus } from '../../contract/__tests__/parts/SearchComboBox';
import { SearchField } from '../SearchField/SearchField';
import { SearchComboBox } from './SearchComboBox';

// SearchComboBox.Status renders only inside a SearchComboBox. It is a polite live region:
// screen readers announce its text when it changes.
const meta = preview.meta({
  title: 'ABMEX/UI-v2/SearchComboBox/Status',
  component: SearchComboBoxStatus,
  args: { children: '6 results' },
  argTypes: { className: { control: false }, style: { control: false } },
  render: (args) => (
    <SearchComboBox className="max-w-96">
      <SearchComboBox.Field aria-label="Search conversations">
        <SearchField.Input placeholder="Title or text" />
      </SearchComboBox.Field>
      <SearchComboBox.Status {...args} />
    </SearchComboBox>
  ),
});

export const Default = meta.story({});
