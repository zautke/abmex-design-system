import preview from '@abmex/storybook/preview';
import { NavigationTreeItem } from '../../contract/__tests__/parts/NavigationTree';
import { Link } from '../Link/Link';
import { NavigationTree } from './NavigationTree';

// NavigationTree.Item renders only inside a NavigationTree; the controls drive "Getting started".
const meta = preview.meta({
  title: 'ABMEX/UI-v2/NavigationTree/NavigationTreeItem',
  component: NavigationTreeItem,
  args: {
    id: 'start',
    textValue: 'Getting started',
    isDisabled: false,
    children: (
      <>
        <NavigationTree.ItemContent><Link href="#start">Getting started</Link></NavigationTree.ItemContent>
        <NavigationTree.Item id="install" textValue="Install">
          <NavigationTree.ItemContent><Link href="#install">Install</Link></NavigationTree.ItemContent>
        </NavigationTree.Item>
      </>
    ),
  },
  argTypes: { className: { control: false }, style: { control: false }, children: { control: false }, render: { control: false } },
  render: (args) => (
    <NavigationTree aria-label="Documentation" defaultExpandedKeys={['start']} className="max-w-64">
      <NavigationTree.Item {...args} />
      <NavigationTree.Item id="theming" textValue="Theming">
        <NavigationTree.ItemContent><Link href="#theming">Theming</Link></NavigationTree.ItemContent>
      </NavigationTree.Item>
    </NavigationTree>
  ),
});

export const Default = meta.story({});
