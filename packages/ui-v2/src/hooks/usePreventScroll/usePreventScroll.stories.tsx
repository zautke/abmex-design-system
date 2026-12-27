import preview from '@abmex/storybook/preview';
import { useState } from 'react';
import { Button } from '../../components/Button';
import { Text } from '../../components/Text';
import { usePreventScroll } from '.';

interface UsePreventScrollDemoProps {
  /** Turn the lock off. On by default here so the docs page stays scrollable. @default true */
  isDisabled?: boolean;
}

/** Calls usePreventScroll; set isDisabled to false and the page stops scrolling. */
function UsePreventScrollDemo({ isDisabled = true }: UsePreventScrollDemoProps) {
  usePreventScroll({ isDisabled });
  const [overflow, setOverflow] = useState('press Check');
  return (
    <div className="flex flex-col items-start gap-2">
      <Text tone="muted" size="sm">{isDisabled ? 'Scrolling is allowed.' : 'The page is locked: try to scroll.'}</Text>
      <div className="flex items-center gap-2">
        <Button variant="outline" size="sm" onPress={() => setOverflow(`html overflow: ${getComputedStyle(document.documentElement).overflow}`)}>Check</Button>
        <Text as="output" tone="muted" className="font-mono text-sm">{overflow}</Text>
      </div>
    </div>
  );
}

const meta = preview.meta({
  title: 'ABMEX/UI-v2/Hooks/usePreventScroll',
  component: UsePreventScrollDemo,
  args: { isDisabled: true },
  parameters: {
    docs: {
      description: {
        component:
          '`usePreventScroll` stops the page from scrolling while it is mounted and enabled, keeps the layout from shifting when the scrollbar goes away, and handles iOS Safari. Modals use it through useModalOverlay. React Aria has no page of its own for it; see [useModalOverlay](https://react-aria.adobe.com/Modal/useModalOverlay).',
      },
    },
  },
});

export const Default = meta.story({});
