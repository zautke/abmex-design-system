import preview from '@abmex/storybook/preview';
import { BreadcrumbsExample } from '../_harness/navigation';
import source from '../_harness/navigation.tsx?raw';
import { HookExample, hookParameters, partSource } from '../_harness/shared';

const meta = preview.meta({
  title: 'ABMEX/UI-v2/Hooks/useBreadcrumbs',
  component: BreadcrumbsExample,
  args: { 'aria-label': 'Breadcrumbs' },
  render: (args) => <HookExample hook="useBreadcrumbs"><BreadcrumbsExample {...args} /></HookExample>,
  parameters: hookParameters(
    "`useBreadcrumbs` labels the `<nav>` landmark that holds a trail of links to the current page. [React Aria docs](https://react-aria.adobe.com/Breadcrumbs/useBreadcrumbs)",
    partSource(source, 'Breadcrumbs'),
  ),
});

export const Example = meta.story({});
