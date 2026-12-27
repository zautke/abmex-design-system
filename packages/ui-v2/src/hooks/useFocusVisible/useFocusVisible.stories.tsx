import preview from '@abmex/storybook/preview';
import { Text } from '../../components/Text';
import { useFocusVisible, type FocusVisibleProps } from '.';

type UseFocusVisibleDemoProps = Pick<FocusVisibleProps, 'isTextInput' | 'autoFocus'>;

/** Calls useFocusVisible and shows whether the page is in keyboard focus mode. Click, then press Tab, to see it change. */
function UseFocusVisibleDemo(props: UseFocusVisibleDemoProps) {
  const { isFocusVisible } = useFocusVisible(props);
  return (
    <div className="flex flex-col items-start gap-2">
      <Text tone="muted" size="sm">Click anywhere on the page, then press Tab.</Text>
      <Text as="output" className="font-mono text-sm" data-focus-visible={isFocusVisible || undefined}>
        isFocusVisible: {String(isFocusVisible)}
      </Text>
    </div>
  );
}

const meta = preview.meta({
  title: 'ABMEX/UI-v2/Hooks/useFocusVisible',
  component: UseFocusVisibleDemo,
  args: { isTextInput: false, autoFocus: false },
  parameters: {
    docs: {
      description: {
        component:
          '`useFocusVisible` tracks, for the whole page, whether the user is moving focus with the keyboard, so a focus ring is shown only then. [React Aria: useFocusVisible](https://react-aria.adobe.com/useFocusVisible)',
      },
    },
  },
});

export const Default = meta.story({});
