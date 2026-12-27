import { FolderOpen } from 'lucide-react';
import preview from '@abmex/storybook/preview';
import { IconLabel } from './index';

const meta = preview.meta({
  title: 'ABMEX/UI/IconLabel',
  component: IconLabel,
  args: { icon: <FolderOpen className="size-4" />, label: 'Projects', collapsed: false },
  argTypes: { icon: { control: false }, label: { control: 'text' } },
  render: ({ icon, label, collapsed }) => <span className="text-fg"><IconLabel icon={icon} label={label} collapsed={collapsed} /></span>,
});

export const Default = meta.story({});

// The label stays mounted but hidden, so the control that holds it must carry the accessible name.
export const Collapsed = meta.story({ args: { collapsed: true } });

export const LabelOnly = meta.story({ args: { icon: undefined } });
