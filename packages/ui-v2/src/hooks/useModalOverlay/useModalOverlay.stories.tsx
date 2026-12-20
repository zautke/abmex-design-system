import preview from '@abmex/storybook/preview';
import { useRef } from 'react';
import { Overlay } from 'react-aria/Overlay';
import { useOverlayTrigger } from 'react-aria/useOverlayTrigger';
import { useOverlayTriggerState, type OverlayTriggerState } from 'react-stately/useOverlayTriggerState';
import { fn } from 'storybook/test';
import { Button } from '../../components/Button';
import { modalVariants } from '../../components/Modal';
import { Text } from '../../components/Text';
import { useModalOverlay, type AriaModalOverlayProps } from '.';

const styles = modalVariants();

function ModalBox({ state, ...props }: AriaModalOverlayProps & { state: OverlayTriggerState }) {
  const ref = useRef<HTMLDivElement>(null);
  const { modalProps, underlayProps } = useModalOverlay(props, state, ref);
  return (
    <Overlay>
      <div {...underlayProps} className={styles.overlay()}>
        <div {...modalProps} ref={ref} role="dialog" aria-modal aria-labelledby="hooks-modal-overlay-title" className={`${styles.modal()} flex flex-col gap-3 p-6`}>
          <h2 id="hooks-modal-overlay-title" className="text-lg font-medium">A modal built with useModalOverlay</h2>
          <Text tone="muted" size="sm">Content outside is inert and the page does not scroll. Escape closes it unless isKeyboardDismissDisabled; a click outside closes it when isDismissable.</Text>
          <Button className="self-end" onPress={state.close}>Close</Button>
        </div>
      </div>
    </Overlay>
  );
}

type UseModalOverlayDemoProps = Pick<AriaModalOverlayProps, 'isDismissable' | 'isKeyboardDismissDisabled'> & { onOpenChange?: (isOpen: boolean) => void };

/** A trigger and a modal: the modal calls useModalOverlay with an overlay trigger state from React Stately. */
function UseModalOverlayDemo({ onOpenChange, ...props }: UseModalOverlayDemoProps) {
  const state = useOverlayTriggerState({ onOpenChange });
  const triggerRef = useRef<HTMLButtonElement>(null);
  const { triggerProps } = useOverlayTrigger({ type: 'dialog' }, state, triggerRef);
  return (
    <div className="flex items-center gap-3">
      <Button {...triggerProps} ref={triggerRef}>Open modal</Button>
      <Text as="output" tone="muted" className="font-mono text-sm">{state.isOpen ? 'open' : 'closed'}</Text>
      {state.isOpen && <ModalBox {...props} state={state} />}
    </div>
  );
}

const meta = preview.meta({
  title: 'ABMEX/UI-v2/Hooks/useModalOverlay',
  component: UseModalOverlayDemo,
  args: { isDismissable: true, isKeyboardDismissDisabled: false, onOpenChange: fn() },
  parameters: {
    docs: {
      description: {
        component:
          '`useModalOverlay` gives a modal its behaviour: content outside is hidden from assistive technology and made inert, page scrolling is locked, focus is contained, and Escape or an outside click can close it. It replaces the deprecated useModal, useModalProvider and useOverlay. [React Aria: useModalOverlay](https://react-aria.adobe.com/Modal/useModalOverlay)',
      },
    },
  },
});

export const Default = meta.story({});
