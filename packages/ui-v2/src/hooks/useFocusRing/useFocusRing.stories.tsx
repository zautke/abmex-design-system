import preview from '@abmex/storybook/preview';
import { Text } from '../../components/Text';
import { useFocusRing, type AriaFocusRingProps } from '.';

type UseFocusRingDemoProps = Pick<AriaFocusRingProps, 'within' | 'isTextInput' | 'autoFocus'>;

/** Calls useFocusRing on a button and draws the focus ring only when isFocusVisible is true. */
function UseFocusRingDemo(props: UseFocusRingDemoProps) {
  const { focusProps, isFocused, isFocusVisible } = useFocusRing(props);
  return (
    <div className="flex flex-col items-start gap-2">
      <button
        {...focusProps}
        type="button"
        data-focus-visible={isFocusVisible || undefined}
        className="rounded-base border border-border bg-surface-2 px-4 py-2 text-fg outline-none data-focus-visible:outline-solid data-focus-visible:outline-focus data-focus-visible:outline-(length:--ring-width) data-focus-visible:outline-offset-(--ring-offset)"
      >
        Click me, then Tab to me
      </button>
      <Text as="output" tone="muted" className="font-mono text-sm">isFocused: {String(isFocused)}, isFocusVisible: {String(isFocusVisible)}</Text>
    </div>
  );
}

const meta = preview.meta({
  title: 'ABMEX/UI-v2/Hooks/useFocusRing',
  component: UseFocusRingDemo,
  args: { within: false, isTextInput: false, autoFocus: false },
  parameters: {
    docs: {
      description: {
        component:
          '`useFocusRing` reports whether an element is focused and whether the focus came from the keyboard (`isFocusVisible`), so a focus ring is drawn for keyboard users and not after a mouse click. [React Aria: useFocusRing](https://react-aria.adobe.com/useFocusRing)',
      },
    },
  },
});

export const Default = meta.story({});
