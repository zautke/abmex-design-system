import preview from '@abmex/storybook/preview';
import { Link } from '../Link/Link';
import { Breadcrumbs } from './Breadcrumbs';

const meta = preview.meta({
  title: 'ABMEX/UI-v2/Breadcrumbs',
  component: Breadcrumbs,
  args: { isDisabled: false, unstyled: false },
  argTypes: { className: { control: false }, style: { control: false }, children: { control: false } },
  render: (args) => (
    <Breadcrumbs {...args}>
      <Breadcrumbs.Item id="home"><Link href="#home">Home</Link></Breadcrumbs.Item>
      <Breadcrumbs.Item id="projects"><Link href="#projects">Projects</Link></Breadcrumbs.Item>
      <Breadcrumbs.Item id="abmex"><Link href="#abmex">ABMEX</Link></Breadcrumbs.Item>
    </Breadcrumbs>
  ),
});

export const Default = meta.story({});
