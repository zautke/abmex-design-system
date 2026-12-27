import preview from '@abmex/storybook/preview';
import { VisuallyHidden as VisuallyHiddenDocs } from '../../contract/__tests__/parts/Reexports';
import { Button } from '../Button/Button';
import { Link } from '../Link/Link';
import { VisuallyHidden } from './index';

// VisuallyHidden keeps its children for assistive technology and hides them from sight.
const meta = preview.meta({
  title: 'ABMEX/UI-v2/VisuallyHidden',
  component: VisuallyHiddenDocs,
  args: { elementType: 'span', isFocusable: false },
  argTypes: { elementType: { control: 'inline-radio', options: ['span', 'div'] }, children: { control: false } },
});

/** An icon-only Button: a screen reader announces "Add to favourites"; only the star is seen. */
export const Default = meta.story({
  render: (args) => (
    <Button variant="outline">
      <span aria-hidden="true">★</span>
      <VisuallyHidden {...args}>Add to favourites</VisuallyHidden>
    </Button>
  ),
});

/** `isFocusable`: a skip link that appears only while it has keyboard focus (press Tab). */
export const SkipLink = meta.story({
  args: { elementType: 'div', isFocusable: true },
  render: (args) => (
    <div className="flex flex-col gap-2">
      <VisuallyHidden {...args}>
        <Link href="#content">Skip to content</Link>
      </VisuallyHidden>
      <p id="content">Press Tab: the skip link shows above this text while it is focused.</p>
    </div>
  ),
});
