import preview from '@abmex/storybook/preview';
import { fn } from 'storybook/test';
import { Link } from '../_harness/navigation';
import source from '../_harness/navigation.tsx?raw';
import { HookExample, hookParameters, partSource } from '../_harness/shared';

const meta = preview.meta({
  title: 'ABMEX/UI-v2/Hooks/useLink',
  component: Link,
  args: { children: 'Adobe', href: 'https://www.adobe.com', target: '_blank', isDisabled: false, onPress: fn() },
  argTypes: { children: { control: 'text' } },
  render: (args) => <HookExample hook="useLink"><Link {...args} /></HookExample>,
  parameters: hookParameters(
    "`useLink` gives a link press handling across input types, the `link` role when the element is not a native `<a>`, client-side routing through `RouterProvider`, and disabled handling. [React Aria docs](https://react-aria.adobe.com/Link/useLink)",
    partSource(source, 'Link'),
  ),
});

export const Example = meta.story({});
