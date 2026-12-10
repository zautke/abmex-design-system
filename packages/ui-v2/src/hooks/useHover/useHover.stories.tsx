import preview from '@abmex/storybook/preview';
import { fn } from 'storybook/test';
import { Text } from '../../components/Text';
import { useHover, type HoverProps } from '.';

type UseHoverDemoProps = Pick<HoverProps, 'isDisabled' | 'onHoverStart' | 'onHoverEnd'>;

/** Calls useHover on a box and shows whether a mouse or pen is over it (touch never hovers). */
function UseHoverDemo(props: UseHoverDemoProps) {
  const { hoverProps, isHovered } = useHover(props);
  return (
    <div className="flex flex-col items-start gap-2">
      <div {...hoverProps} data-hovered={isHovered || undefined} className="rounded-base border border-border bg-surface-2 px-4 py-2 text-fg data-hovered:bg-primary-soft">
        Hover me
      </div>
      <Text as="output" tone="muted" className="font-mono text-sm">isHovered: {String(isHovered)}</Text>
    </div>
  );
}

const meta = preview.meta({
  title: 'ABMEX/UI-v2/Hooks/useHover',
  component: UseHoverDemo,
  args: { isDisabled: false, onHoverStart: fn(), onHoverEnd: fn() },
  parameters: {
    docs: {
      description: {
        component:
          '`useHover` handles pointer hover interactions for an element. It ignores emulated mouse events on touch devices, so a hover state never sticks after a tap. [React Aria: useHover](https://react-aria.adobe.com/useHover)',
      },
    },
  },
});

export const Default = meta.story({});
