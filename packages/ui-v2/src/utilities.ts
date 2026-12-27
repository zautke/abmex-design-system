// React Aria Components' and React Aria's values that are neither a hook nor part of one ABMEX
// component folder, re-exported unchanged under their React Aria names (OD-4; independent audit
// G5, G6 and section 6). contract/exports-coverage.test.ts holds each to the upstream object.

// Slots and render props (docs: Customization, Styling).
export { DEFAULT_SLOT, Provider } from 'react-aria-components/slots';
export { composeRenderProps } from 'react-aria-components/composeRenderProps';
export type {
  ChildrenOrFunction,
  ClassNameOrFunction,
  DOMRenderFunction,
  DOMRenderProps,
  RenderProps,
  StyleOrFunction,
  StyleRenderProps,
} from 'react-aria-components';

// Routing and server rendering (docs: Frameworks).
export { RouterProvider, SSRProvider } from 'react-aria-components';
export type { RouterConfig } from 'react-aria-components';
export type { SSRProviderProps } from 'react-aria/SSRProvider';

// Drag and drop (docs: Drag and Drop). The contexts are the ones every DropIndicator part reads.
export { DIRECTORY_DRAG_TYPE, DragAndDropContext, DropIndicatorContext, isDirectoryDropItem, isFileDropItem, isTextDropItem } from 'react-aria-components/useDragAndDrop';
export { DragPreview } from 'react-aria/useDrag';
export type { DragPreviewProps } from 'react-aria/useDrag';
export { ListDropTargetDelegate } from 'react-aria/ListDropTargetDelegate';

// Focus and interaction modality.
export { FocusRing } from 'react-aria/FocusRing';
export type { FocusRingProps } from 'react-aria/FocusRing';
export { FocusScope } from 'react-aria/FocusScope';
export type { FocusScopeProps } from 'react-aria/FocusScope';
export { setInteractionModality } from 'react-aria-components';

// Overlays for components built from the hooks (useOverlay, usePopover, useModalOverlay, useSelect).
export { DismissButton, Overlay } from 'react-aria/Overlay';
export type { DismissButtonProps, OverlayProps } from 'react-aria/Overlay';
export { UNSAFE_PortalProvider } from 'react-aria/PortalProvider';
export type { PortalProviderProps } from 'react-aria/PortalProvider';
export { ModalProvider, OverlayContainer, OverlayProvider } from 'react-aria';
export type { ModalProviderProps, OverlayContainerProps } from 'react-aria';
export { HiddenSelect } from 'react-aria/useSelect';
export type { HiddenSelectProps } from 'react-aria/useSelect';

// Props, refs, keyboard navigation and the token field selection.
export { chain } from 'react-aria/chain';
export { mergeProps } from 'react-aria/mergeProps';
export { mergeRefs } from 'react-aria/mergeRefs';
export { ListKeyboardDelegate } from 'react-aria/ListKeyboardDelegate';
export { getSelection, setTokenFieldSelection, tokenFieldPositionToDOMRange } from 'react-aria';
