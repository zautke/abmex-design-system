import preview from '@abmex/storybook/preview';
import { Text } from '../../components/Text';
import { useVisuallyHidden, type VisuallyHiddenProps } from '.';

type UseVisuallyHiddenDemoProps = Pick<VisuallyHiddenProps, 'isFocusable'>;

/** Calls useVisuallyHidden on a skip link: hidden from sight but read by screen readers, and shown on focus when isFocusable. */
function UseVisuallyHiddenDemo({ isFocusable = true }: UseVisuallyHiddenDemoProps) {
  const { visuallyHiddenProps } = useVisuallyHidden({ isFocusable });
  return (
    <div className="flex flex-col items-start gap-2">
      <Text tone="muted" size="sm">Press Tab from here: the skip link appears only while focused{isFocusable ? '' : ' (isFocusable is off, so it stays hidden)'}.</Text>
      <a {...visuallyHiddenProps} href="#hooks-visually-hidden-target" className="rounded-base bg-primary px-3 py-1 text-primary-fg">Skip to content</a>
      <div id="hooks-visually-hidden-target" className="rounded-base border border-border px-4 py-2 text-fg">Content</div>
    </div>
  );
}

const meta = preview.meta({
  title: 'ABMEX/UI-v2/Hooks/useVisuallyHidden',
  component: UseVisuallyHiddenDemo,
  args: { isFocusable: true },
  parameters: {
    docs: {
      description: {
        component:
          '`useVisuallyHidden` returns styles that hide an element from sight while keeping it in the accessibility tree; with `isFocusable` it shows again while focused, as a skip link needs. [React Aria: VisuallyHidden](https://react-aria.adobe.com/VisuallyHidden)',
      },
    },
  },
});

export const Default = meta.story({});
