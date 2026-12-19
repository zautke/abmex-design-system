import preview from '@abmex/storybook/preview';
import { ColorSwatch } from '../_harness/color';
import source from '../_harness/color.tsx?raw';
import { HookExample, hookParameters, partSource } from '../_harness/shared';

const meta = preview.meta({
  title: 'ABMEX/UI-v2/Hooks/useColorSwatch',
  component: ColorSwatch,
  args: { color: '#f00a', colorName: '' },
  render: (args) => <HookExample hook="useColorSwatch"><ColorSwatch {...args} /></HookExample>,
  parameters: hookParameters(
    "`useColorSwatch` gives a color preview the `img` role and a localized description of its color, such as \"vibrant red, 67% transparent\". [React Aria docs](https://react-aria.adobe.com/ColorSwatch/useColorSwatch)",
    partSource(source, 'ColorSwatch'),
  ),
});

export const Example = meta.story({});
