import preview from '@abmex/storybook/preview';
import { FileText } from 'lucide-react';
import { Icon } from './Icon';

const meta = preview.meta({
  title: 'ABMEX/Components/Icon',
  component: Icon,
  args: { label: 'Document', options: { size: 'md' }, children: <FileText /> },
  argTypes: { children: { control: false } },
});

export const Default = meta.story({});

export const Sizes = meta.story({
  render: () => (
    <div style={{ display: 'flex', gap: 'calc(var(--spacing) * 4)', alignItems: 'center' }}>
      {(['sm', 'md', 'lg'] as const).map(size => <Icon key={size} label={`Document, ${size}`} options={{ size }}><FileText /></Icon>)}
    </div>
  ),
});

export const Decorative = meta.story({ args: { label: undefined } });
