import preview from '@abmex/storybook/preview';
import { BreadcrumbsExample } from '../_harness/navigation';
import source from '../_harness/navigation.tsx?raw';
import { HookExample, hookParameters, partSource } from '../_harness/shared';

const meta = preview.meta({
  title: 'ABMEX/UI-v2/Hooks/useBreadcrumbItem',
  component: BreadcrumbsExample,
  args: { 'aria-label': 'Breadcrumbs' },
  render: (args) => <HookExample hook="useBreadcrumbItem"><BreadcrumbsExample {...args} /></HookExample>,
  parameters: hookParameters(
    "`useBreadcrumbItem` builds one link of a breadcrumb trail; the current item gets `aria-current=\"page\"` and stops being a link. [React Aria docs](https://react-aria.adobe.com/Breadcrumbs/useBreadcrumbs)",
    partSource(source, 'BreadcrumbItem'),
  ),
});

export const Example = meta.story({});
