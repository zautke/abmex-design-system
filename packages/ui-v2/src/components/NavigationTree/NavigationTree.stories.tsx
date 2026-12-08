import preview from '@abmex/storybook/preview';
import { Link } from '../Link/Link';
import { NavigationTree } from './NavigationTree';

const meta = preview.meta({
  title: 'ABMEX/UI-v2/NavigationTree',
  component: NavigationTree,
  args: { 'aria-label': 'Documentation', unstyled: false },
  argTypes: { expandedKeys: { control: false }, className: { control: false }, style: { control: false }, children: { control: false } },
  render: (args) => (
    <NavigationTree {...args} className="max-w-64">
      <NavigationTree.Section>
        <NavigationTree.Header>Guides</NavigationTree.Header>
        <NavigationTree.Item id="start" textValue="Getting started">
          <NavigationTree.ItemContent><Link href="#start">Getting started</Link></NavigationTree.ItemContent>
          <NavigationTree.Item id="install" textValue="Install">
            <NavigationTree.ItemContent><Link href="#install">Install</Link></NavigationTree.ItemContent>
          </NavigationTree.Item>
        </NavigationTree.Item>
        <NavigationTree.Item id="theming" textValue="Theming">
          <NavigationTree.ItemContent><Link href="#theming">Theming</Link></NavigationTree.ItemContent>
        </NavigationTree.Item>
      </NavigationTree.Section>
    </NavigationTree>
  ),
});

export const Default = meta.story({});
