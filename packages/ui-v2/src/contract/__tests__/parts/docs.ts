// Docgen support for the subcomponent stories (ABMEX/UI-v2/<Root>/<Part>), for
// Storybook only: not shipped (vite.config.ts excludes __tests__).
//
// react-docgen-typescript documents a module's exports, not the members that
// `Object.assign(Root, { Item, ... })` adds, so a part would get no props table.
// Each file in this folder re-exports its root's parts under the root-plus-part
// name, typed with Part. Docgen documents the export, and Storybook attaches
// the result to the part itself (the export is the same function), so a part's
// story gets Controls, a props table and a components-manifest entry of its own.
import type { ReactElement } from 'react';

/**
 * A documented part: the part itself, typed with the props it documents. `D` redeclares what the
 * part documents differently from RAC. RAC documents its own class (`react-aria-*`) as the
 * `className` default; ABMEX replaces it with the part's identity class (OD-6), so every part
 * that takes `className` redeclares it here with that class as its `@default`:
 *
 *     ListBox.Item as Part<ListBoxItemProps, { className?: ListBoxItemProps['className'] }>
 *
 * with a JSDoc comment on that `className` that names the class and ends `@default 'abmex-ListBox-Item'`.
 *
 * stories.test.tsx holds each shim to it: the class a shim names must be the one its part's
 * stories render, and a part that names none must say why (it renders no element).
 */
export type Part<P, D = unknown> = (props: unknown extends D ? P : Omit<P, keyof D> & D) => ReactElement | null;
