import preview from '@abmex/storybook/preview';
import { Link } from './Link';

const meta = preview.meta({
  title: 'ABMEX/UI-v2/Link',
  component: Link,
  args: {"children": "Read the release notes", "href": "#release-notes", "isDisabled": false, "unstyled": false},
  argTypes: {
    className: { control: false },
    style: { control: false },
  },
});

export const Default = meta.story({});
export const Unstyled = meta.story({ args: { unstyled: true } });
