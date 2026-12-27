import preview from '@abmex/storybook/preview';
import { BreadcrumbsItem } from '../../contract/__tests__/parts/Breadcrumbs';
import { Link } from '../Link/Link';
import { Breadcrumbs } from './Breadcrumbs';

// Breadcrumbs.Item renders only inside Breadcrumbs; the controls drive the middle item.
const meta = preview.meta({
  title: 'ABMEX/UI-v2/Breadcrumbs/Breadcrumb',
  component: BreadcrumbsItem,
  args: { id: 'projects' },
  argTypes: { className: { control: false }, style: { control: false }, children: { control: false } },
  render: (args) => (
    <Breadcrumbs>
      <Breadcrumbs.Item id="home"><Link href="#home">Home</Link></Breadcrumbs.Item>
      <Breadcrumbs.Item {...args}><Link href="#projects">Projects</Link></Breadcrumbs.Item>
      <Breadcrumbs.Item id="abmex"><Link href="#abmex">ABMEX</Link></Breadcrumbs.Item>
    </Breadcrumbs>
  ),
});

export const Default = meta.story({});
