import preview from '@abmex/storybook/preview';
import { useRef, useState } from 'react';
import { fn } from 'storybook/test';
import { Text } from '../../components/Text';
import { useInteractOutside, type InteractOutsideProps } from '.';

type UseInteractOutsideDemoProps = Pick<InteractOutsideProps, 'isDisabled' | 'onInteractOutside'>;

/** Calls useInteractOutside on a panel and counts pointer interactions outside it. */
function UseInteractOutsideDemo({ onInteractOutside, ...options }: UseInteractOutsideDemoProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [count, setCount] = useState(0);
  useInteractOutside({ ...options, ref, onInteractOutside: (e) => { setCount((n) => n + 1); onInteractOutside?.(e); } });
  return (
    <div className="flex flex-col items-start gap-2">
      <div ref={ref} className="rounded-base border border-border bg-surface-2 px-4 py-2 text-fg">Click anywhere outside this panel</div>
      <Text as="output" tone="muted" className="font-mono text-sm">{count} interactions outside</Text>
    </div>
  );
}

const meta = preview.meta({
  title: 'ABMEX/UI-v2/Hooks/useInteractOutside',
  component: UseInteractOutsideDemo,
  args: { isDisabled: false, onInteractOutside: fn() },
  parameters: {
    docs: {
      description: {
        component:
          '`useInteractOutside` calls a handler when the user presses a pointer outside an element; overlays use it to close on an outside click. React Aria has no page of its own for it; [useModalOverlay](https://react-aria.adobe.com/Modal/useModalOverlay) documents the behaviour it gives a modal.',
      },
    },
  },
});

export const Default = meta.story({});
