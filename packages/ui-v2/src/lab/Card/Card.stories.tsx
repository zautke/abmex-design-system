import preview from '@abmex/storybook/preview';
import { Heading } from '../../components/Heading/Heading';
import { Text } from '../../components/Text/Text';
import { Card } from './Card';

const meta = preview.meta({
  title: 'ABMEX/UI-v2/Lab/Card',
  component: Card,
  args: { padding: 'md', elevation: 'raised', as: 'article', gap: 'sm', unstyled: false },
  argTypes: {
    padding: { control: 'inline-radio', options: ['none', 'sm', 'md', 'lg'] },
    elevation: { control: 'inline-radio', options: ['flat', 'raised', 'floating'] },
    as: { control: 'inline-radio', options: ['div', 'article', 'section', 'li'] },
    className: { control: false },
  },
  render: (args) => (
    <Card {...args} className="max-w-sm">
      <Heading level={3}>Five things Desktop does that the CLI does not</Heading>
      <Text>Same assistant, different interface. For product managers and designers.</Text>
    </Card>
  ),
});

export const Default = meta.story({});
export const Flat = meta.story({ args: { elevation: 'flat' } });
export const Floating = meta.story({ args: { elevation: 'floating', padding: 'lg' } });
export const Unstyled = meta.story({ args: { unstyled: true } });

/** The four paddings, `none` to `lg`. */
export const Paddings = meta.story({
  render: (args) => (
    <div className="flex items-start gap-4">
      {(['none', 'sm', 'md', 'lg'] as const).map((padding) => (
        <Card key={padding} {...args} padding={padding}>
          <Text className="font-mono text-mono-sm">padding = {padding}</Text>
        </Card>
      ))}
    </div>
  ),
});

/** A card needs nothing around it: here three stand in a plain grid. */
export const InAGrid = meta.story({
  render: (args) => (
    <div className="grid max-w-3xl grid-cols-3 gap-4">
      {['Plan', 'Build', 'Ship'].map((title) => (
        <Card key={title} {...args}>
          <Heading level={3}>{title}</Heading>
          <Text>One self-contained piece of content.</Text>
        </Card>
      ))}
    </div>
  ),
});
