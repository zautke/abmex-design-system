import { useState } from 'react';
import preview from '@abmex/storybook/preview';
import { LayoutGrid, List, Search } from 'lucide-react';
import { IconButton } from '../../primitives/foundation/IconButton';
import { Tabs } from '../tabs';
import type { TabsOrientation } from '../tabs/Tabs';
import { ButtonGroup } from './ButtonGroup';

const meta = preview.meta({
  title: 'ABMEX/Components/ButtonGroup',
  component: ButtonGroup,
  args: { variant: 'joined', 'aria-label': 'View options' },
  argTypes: { variant: { control: 'inline-radio', options: ['joined', 'spaced'] } },
  render: args => (
    <ButtonGroup {...args}>
      <IconButton label="Grid view"><LayoutGrid /></IconButton>
      <IconButton label="List view"><List /></IconButton>
      <IconButton label="Search"><Search /></IconButton>
    </ButtonGroup>
  ),
});

export const Default = meta.story({});

export const Spaced = meta.story({ args: { variant: 'spaced' } });

export const WithTabControls = meta.story({
  render: () => {
    const [orientation, setOrientation] = useState<TabsOrientation>('horizontal');
    return (
      <ButtonGroup aria-label="Tab layout">
        <Tabs.OrientationToggle value={orientation} onValueChange={setOrientation} />
        <Tabs.Switcher value="a" onSelect={() => {}} groups={[{ label: 'Documents', items: [{ value: 'a', label: 'README.md' }, { value: 'b', label: 'Release plan.md' }] }]} />
      </ButtonGroup>
    );
  },
});
