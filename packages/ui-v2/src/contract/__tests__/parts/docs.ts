// Docgen support for the subcomponent stories (ABMEX/UI-v2/<Root>/<Part>), for
// Storybook only: not shipped (vite.config.ts excludes __tests__).
//
// react-docgen-typescript documents a module's exports, not the members that
// `Object.assign(Root, { Item, ... })` adds, so a part would get no props table.
// Each file in this folder re-exports its root's parts under the root-plus-part
// name, typed with PartDocs. Docgen documents the export, and Storybook attaches
// the result to the part itself (the export is the same function), so a part's
// story gets Controls, a props table and a components-manifest entry of its own.
import type { ReactElement } from 'react';

/**
 * A part's props as documented. RAC documents its own class (`react-aria-*`) as
 * the className default; ABMEX replaces it with the part's identity class (OD-6),
 * so the RAC default is dropped and the identity is named instead.
 */
export type PartDocs<P> = 'className' extends keyof P
  ? Omit<P, 'className'> & {
      /**
       * Classes added after the part's identity class `abmex-<Root>-<Part>` and the
       * ABMEX default classes (dropped by `unstyled`): a string, or a function of RAC's render state.
       */
      className?: P extends { className?: infer C } ? C : never;
    }
  : P;

/** A documented part: the part itself, typed with its documented props. */
export type Part<P> = (props: PartDocs<P>) => ReactElement | null;
