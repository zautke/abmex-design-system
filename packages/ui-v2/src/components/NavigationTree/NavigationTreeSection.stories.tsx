import preview from '@abmex/storybook/preview';
import { NavigationTreeSection } from '../../contract/__tests__/parts/NavigationTree';
import { Link } from '../Link/Link';
import { NavigationTree } from './NavigationTree';

// NavigationTree.Section renders only inside a NavigationTree; the controls drive the first section.
const meta = preview.meta({
  title: 'ABMEX/UI-v2/NavigationTree/NavigationTreeSection',
  component: NavigationTreeSection,
  args: { id: 'guides', 'aria-label': 'Guides' },
  argTypes: { className: { control: false }, style: { control: false }, children: { control: false }, items: { control: false }, dependencies: { control: false } },
  render: (args) => (
    <NavigationTree aria-label="Documentation" className="max-w-64">
      <NavigationTree.Section {...args}>
        <NavigationTree.Header>Guides</NavigationTree.Header>
        <NavigationTree.Item id="start" textValue="Getting started">
          <NavigationTree.ItemContent><Link href="#start">Getting started</Link></NavigationTree.ItemContent>
        </NavigationTree.Item>
      </NavigationTree.Section>
      <NavigationTree.Section id="reference">
        <NavigationTree.Header>Reference</NavigationTree.Header>
        <NavigationTree.Item id="tokens" textValue="Tokens">
          <NavigationTree.ItemContent><Link href="#tokens">Tokens</Link></NavigationTree.ItemContent>
        </NavigationTree.Item>
      </NavigationTree.Section>
    </NavigationTree>
  ),
});

export const Default = meta.story({});
