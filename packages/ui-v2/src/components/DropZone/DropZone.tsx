// DropZone: an atom on RAC DropZone. RAC owns drag and drop, the drop target state and the keyboard and clipboard alternatives (paste, a visually hidden button).
import type { Ref } from 'react';
import { DropZone as RACDropZone, type DropZoneProps as RACDropZoneProps } from 'react-aria-components/DropZone';
import { tv } from 'tailwind-variants';
import { atomOf, type StyleContract } from '../../contract/contract';

/** DropZone's look as a recipe (OD-1). */
export const dropZoneVariants = tv({ base: "flex min-h-24 flex-col items-center justify-center gap-1 rounded-base border border-dashed border-border-strong p-4 text-sm text-fg-muted transition-colors duration-fast data-drop-target:border-primary data-drop-target:bg-primary-soft data-drop-target:text-primary-soft-fg data-focus-visible:outline-solid data-focus-visible:outline-focus data-disabled:opacity-disabled" });

export type DropZoneOwnProps = StyleContract;

declare module '../../contract/contract' {
  interface ComponentDefaults { DropZone?: DropZoneOwnProps }
}

export interface DropZoneProps extends RACDropZoneProps, DropZoneOwnProps {
  /**
   * Classes added after the identity class `abmex-DropZone` and the ABMEX default
   * classes (dropped by `unstyled`): a string, or a function of RAC's render state (OD-6).
   * @default 'abmex-DropZone'
   */
  className?: RACDropZoneProps['className'];
  ref?: Ref<HTMLDivElement>;
}

export const DropZone = atomOf<DropZoneProps, object>('DropZone', RACDropZone, (own) => dropZoneVariants(own), []);
