import preview from '@abmex/storybook/preview';
import { StatusDot } from './StatusDot';

const meta = preview.meta({
  title: 'ABMEX/UI-v2/StatusDot',
  component: StatusDot,
  args: { tone: 'success', pulse: false, label: 'Connected', unstyled: false },
  argTypes: { tone: { control: 'inline-radio', options: ['success', 'warning', 'danger', 'neutral'] }, className: { control: false } },
});

export const Default = meta.story({});
export const Probing = meta.story({ args: { tone: 'warning', pulse: true, label: 'Connecting' } });
