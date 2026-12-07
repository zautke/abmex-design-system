import preview from '@abmex/storybook/preview';
import { StatusDot } from './StatusDot';

const meta = preview.meta({
  title: 'ABMEX/Components/StatusDot',
  component: StatusDot,
  args: { tone: 'success', label: 'Connected' },
  argTypes: { tone: { control: 'inline-radio', options: ['success', 'warning', 'danger', 'neutral'] } },
});

export const Default = meta.story({});

export const Tones = meta.story({
  render: () => (
    <div style={{ display: 'flex', gap: 'calc(var(--spacing) * 4)', alignItems: 'center', color: 'var(--fg)' }}>
      {(['success', 'warning', 'danger', 'neutral'] as const).map(tone => (
        <span key={tone} style={{ display: 'inline-flex', gap: 'calc(var(--spacing) * 2)', alignItems: 'center' }}>
          <StatusDot tone={tone} label={tone} /> {tone}
        </span>
      ))}
    </div>
  ),
});

export const Pulsing = meta.story({ args: { tone: 'warning', pulse: true, label: 'Connecting' } });

export const Decorative = meta.story({ args: { label: undefined } });
