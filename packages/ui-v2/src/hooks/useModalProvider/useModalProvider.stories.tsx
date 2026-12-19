import preview from '@abmex/storybook/preview';
import { useState } from 'react';
import { FocusScope } from 'react-aria/FocusScope';
import { ModalProvider, OverlayContainer, useModal } from 'react-aria';
import { Button } from '../../components/Button';
import { modalVariants } from '../../components/Modal';
import { Text } from '../../components/Text';
import { useModalProvider } from '.';

const styles = modalVariants();

function LegacyModal({ onClose }: { onClose: () => void }) {
  const { modalProps } = useModal();
  return (
    <div className={styles.overlay()}>
      <FocusScope contain restoreFocus autoFocus>
        <div {...modalProps} role="dialog" aria-modal aria-label="Modal" className={`${styles.modal()} flex flex-col gap-3 p-6`}>
          <Text size="sm">The content behind this modal now has aria-hidden="true".</Text>
          <Button className="self-end" onPress={onClose}>Close</Button>
        </div>
      </FocusScope>
    </div>
  );
}

/** Content that calls useModalProvider: its props carry aria-hidden while a modal inside the provider is open. */
function Content({ label }: { label: string }) {
  const { modalProviderProps } = useModalProvider();
  const [open, setOpen] = useState(false);
  return (
    <div {...modalProviderProps} className="flex items-center gap-3">
      <Button onPress={() => setOpen(true)}>{label}</Button>
      <Text as="output" tone="muted" className="font-mono text-sm">aria-hidden: {String(modalProviderProps['aria-hidden'] ?? false)}</Text>
      {open && <OverlayContainer><LegacyModal onClose={() => setOpen(false)} /></OverlayContainer>}
    </div>
  );
}

interface UseModalProviderDemoProps {
  /** Label of the button that opens the modal. @default 'Open modal' */
  label?: string;
}

/** The deprecated pattern: ModalProvider around content that spreads useModalProvider's props. */
function UseModalProviderDemo({ label = 'Open modal' }: UseModalProviderDemoProps) {
  return <ModalProvider><Content label={label} /></ModalProvider>;
}

const meta = preview.meta({
  title: 'ABMEX/UI-v2/Hooks/useModalProvider',
  component: UseModalProviderDemo,
  args: { label: 'Open modal' },
  tags: ['deprecated'],
  parameters: {
    docs: {
      description: {
        component:
          '**Deprecated.** React Aria\'s docs no longer document `useModalProvider`; use [useModalOverlay](https://react-aria.adobe.com/Modal/useModalOverlay), which hides outside content itself. `useModalProvider` returns the props (`aria-hidden`) for an element inside a `ModalProvider`, set while a modal in that provider is open. react-aria 3.54 still exports it.',
      },
    },
  },
});

export const Default = meta.story({});
