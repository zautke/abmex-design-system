import preview from '@abmex/storybook/preview';
import { useState } from 'react';
import { FocusScope } from 'react-aria/FocusScope';
import { OverlayContainer, OverlayProvider } from 'react-aria';
import { Button } from '../../components/Button';
import { modalVariants } from '../../components/Modal';
import { Text } from '../../components/Text';
import { useModal } from '.';

const styles = modalVariants();

function LegacyModal({ isDisabled, onClose }: { isDisabled?: boolean; onClose: () => void }) {
  const { modalProps } = useModal({ isDisabled });
  return (
    <div className={styles.overlay()}>
      <FocusScope contain restoreFocus autoFocus>
        <div {...modalProps} role="dialog" aria-modal aria-labelledby="hooks-use-modal-title" className={`${styles.modal()} flex flex-col gap-3 p-6`}>
          <h2 id="hooks-use-modal-title" className="text-lg font-medium">A modal built with useModal</h2>
          <Text tone="muted" size="sm">While it is open, the OverlayProvider around the page content has aria-hidden.</Text>
          <Button className="self-end" onPress={onClose}>Close</Button>
        </div>
      </FocusScope>
    </div>
  );
}

interface UseModalDemoProps {
  /** Do not hide the content outside the modal. @default false */
  isDisabled?: boolean;
}

/** The deprecated pattern: OverlayProvider around the content, OverlayContainer around the modal, useModal in the modal. */
function UseModalDemo({ isDisabled = false }: UseModalDemoProps) {
  const [open, setOpen] = useState(false);
  return (
    <OverlayProvider className="flex items-center gap-3">
      <Button onPress={() => setOpen(true)}>Open modal</Button>
      <Text as="output" tone="muted" className="font-mono text-sm">{open ? 'open' : 'closed'}</Text>
      {open && <OverlayContainer><LegacyModal isDisabled={isDisabled} onClose={() => setOpen(false)} /></OverlayContainer>}
    </OverlayProvider>
  );
}

const meta = preview.meta({
  title: 'ABMEX/UI-v2/Hooks/useModal',
  component: UseModalDemo,
  args: { isDisabled: false },
  tags: ['deprecated'],
  parameters: {
    docs: {
      description: {
        component:
          '**Deprecated.** React Aria\'s docs no longer document `useModal`; use [useModalOverlay](https://react-aria.adobe.com/Modal/useModalOverlay), which hides outside content without an OverlayProvider or OverlayContainer. `useModal` hides the content outside the current `OverlayContainer` from screen readers while mounted. react-aria 3.54 still exports it.',
      },
    },
  },
});

export const Default = meta.story({});
