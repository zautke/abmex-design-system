import preview from '@abmex/storybook/preview';
import { ToolbarExample } from '../_harness/navigation';
import source from '../_harness/navigation.tsx?raw';
import { HookExample, hookParameters, partSource } from '../_harness/shared';

const meta = preview.meta({
  title: 'ABMEX/UI-v2/Hooks/useToolbar',
  component: ToolbarExample,
  args: { orientation: 'horizontal' },
  argTypes: { orientation: { control: 'inline-radio', options: ['horizontal', 'vertical'] } },
  render: (args) => <HookExample hook="useToolbar"><ToolbarExample {...args} /></HookExample>,
  parameters: hookParameters(
    "`useToolbar` groups controls into one `toolbar` tab stop: arrow keys move focus between its controls and Tab leaves it. [React Aria docs](https://react-aria.adobe.com/Toolbar/useToolbar)",
    partSource(source, 'Toolbar'),
  ),
});

export const Example = meta.story({});
