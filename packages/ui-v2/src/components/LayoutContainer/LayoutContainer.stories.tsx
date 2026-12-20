import preview from '@abmex/storybook/preview';
import { Button } from '../Button/Button';
import { LayoutContainer } from './LayoutContainer';

const meta = preview.meta({
  title: 'ABMEX/UI-v2/LayoutContainer',
  component: LayoutContainer,
  args: { as: 'div', display: 'flex', direction: 'row', gap: 'sm', align: 'center', wrap: false, unstyled: false },
  argTypes: {
    as: { control: 'select', options: ['div', 'section', 'nav', 'ul', 'form'] },
    display: { control: 'inline-radio', options: ['flex', 'grid', 'block'] },
    direction: { control: 'inline-radio', options: ['row', 'column'] },
    gap: { control: 'inline-radio', options: ['none', 'xs', 'sm', 'md', 'lg', 'xl'] },
    align: { control: 'inline-radio', options: ['start', 'center', 'end', 'stretch'] },
    justify: { control: 'inline-radio', options: ['start', 'center', 'end', 'between'] },
    className: { control: false },
    children: { control: false },
  },
  render: (args) => (
    <LayoutContainer {...args}>
      <Button>One</Button>
      <Button variant="outline">Two</Button>
      <Button variant="ghost">Three</Button>
    </LayoutContainer>
  ),
});

export const Default = meta.story({});
export const Column = meta.story({ args: { direction: 'column', align: 'start' } });
