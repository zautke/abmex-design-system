import preview from '@abmex/storybook/preview';
import { SeparatorExample } from '../_harness/navigation';
import source from '../_harness/navigation.tsx?raw';
import { HookExample, hookParameters, partSource } from '../_harness/shared';

const meta = preview.meta({
  title: 'ABMEX/UI-v2/Hooks/useSeparator',
  component: SeparatorExample,
  args: { orientation: 'horizontal' },
  argTypes: { orientation: { control: 'inline-radio', options: ['horizontal', 'vertical'] } },
  render: (args) => <HookExample hook="useSeparator"><SeparatorExample {...args} /></HookExample>,
  parameters: hookParameters(
    "`useSeparator` gives a divider the `separator` role and its `aria-orientation` when it is not a native `<hr>`. [React Aria docs](https://react-aria.adobe.com/Separator/useSeparator)",
    partSource(source, 'Separator'),
  ),
});

export const Example = meta.story({});
