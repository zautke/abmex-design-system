import preview from '@abmex/storybook/preview';
import { Text } from './Text';

const meta = preview.meta({
  title: 'ABMEX/Components/Text',
  component: Text,
  args: { children: 'Deployment finished in 2 min', options: { tone: 'inherit', truncate: false } },
});

export const Default = meta.story({});

export const Tones = meta.story({
  render: () => (
    <div style={{ display: 'grid', gap: 'calc(var(--spacing) * 2)' }}>
      <Text options={{ tone: 'inherit' }}>Inherit: takes the surrounding colour</Text>
      <Text options={{ tone: 'muted' }}>Muted: secondary information</Text>
      <Text options={{ tone: 'strong' }}>Strong: the thing to read first</Text>
    </div>
  ),
});

export const Truncated = meta.story({
  render: () => (
    <div style={{ width: '12rem', border: '1px solid var(--border)', padding: 'calc(var(--spacing) * 2)' }}>
      <Text options={{ truncate: true }}>A long file name that does not fit, quarterly-report-final-revised.md</Text>
    </div>
  ),
});

export const AsHeading = meta.story({ render: () => <Text as="h2" options={{ tone: 'strong' }}>Section heading</Text> });

export const Unstyled = meta.story({ args: { unstyled: true, options: { tone: 'muted' }, children: 'Unstyled: tone classes are not applied' } });
