import preview from '@abmex/storybook/preview';
import { NavigationTreeItemContent } from '../../contract/__tests__/parts/NavigationTree';
import { Link } from '../Link/Link';
import { NavigationTree } from './NavigationTree';

// NavigationTree.ItemContent renders only inside a NavigationTree.Item and holds its Link.
const meta = preview.meta({
  title: 'ABMEX/UI-v2/NavigationTree/NavigationTreeItemContent',
  component: NavigationTreeItemContent,
  args: { children: <Link href="#start">Getting started</Link> },
  argTypes: { children: { control: false } },
  render: (args) => (
    <NavigationTree aria-label="Documentation" className="max-w-64">
      <NavigationTree.Item id="start" textValue="Getting started">
        <NavigationTree.ItemContent {...args} />
      </NavigationTree.Item>
      <NavigationTree.Item id="theming" textValue="Theming">
        <NavigationTree.ItemContent><Link href="#theming">Theming</Link></NavigationTree.ItemContent>
      </NavigationTree.Item>
    </NavigationTree>
  ),
});

export const Default = meta.story({});
