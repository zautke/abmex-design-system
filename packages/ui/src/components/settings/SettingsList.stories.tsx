import preview from '@abmex/storybook/preview';
import { SettingsList, SettingsRow } from './SettingsLayout';

const rows = (names: string[]) =>
  names.map(name => (
    <li key={name}>
      <SettingsRow trailing={<span>Added 2 days ago</span>}>
        <span>{name}</span>
      </SettingsRow>
    </li>
  ));

const meta = preview.meta({
  title: 'ABMEX/Components/SettingsList',
  component: SettingsList,
  args: { children: rows(['Item A', 'Item B', 'Item C']) },
  argTypes: { children: { control: false } },
  render: args => (
    <div style={{ width: '24rem', color: 'var(--fg)' }}>
      <SettingsList {...args} />
    </div>
  ),
});

export const Default = meta.story({});

export const SingleItem = meta.story({ args: { children: rows(['Item A']) } });

export const ManyItems = meta.story({
  args: { children: rows(Array.from({ length: 12 }, (_, i) => `Item ${i + 1}`)) },
});
