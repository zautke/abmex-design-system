import preview from '@abmex/storybook/preview';
import { NavigationTreeHeader } from '../../contract/__tests__/parts/NavigationTree';
import { Link } from '../Link/Link';
import { NavigationTree } from './NavigationTree';

// NavigationTree.Header renders only inside a NavigationTree.Section; the controls drive the header.
const meta = preview.meta({
  title: 'ABMEX/UI-v2/NavigationTree/NavigationTreeHeader',
  component: NavigationTreeHeader,
  args: { children: 'Guides' },
  argTypes: { className: { control: false }, style: { control: false } },
  render: (args) => (
    <NavigationTree aria-label="Documentation" className="max-w-64">
      <NavigationTree.Section id="guides">
        <NavigationTree.Header {...args} />
        <NavigationTree.Item id="start" textValue="Getting started">
          <NavigationTree.ItemContent><Link href="#start">Getting started</Link></NavigationTree.ItemContent>
        </NavigationTree.Item>
      </NavigationTree.Section>
    </NavigationTree>
  ),
});

export const Default = meta.story({});
