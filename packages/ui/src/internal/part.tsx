import { createContext, createElement, use } from 'react';
import type { Context, ElementType } from 'react';
import { useRoot } from '../primitives/foundation/contract';
import type { PartAppearance, PrimitiveComponent, PrimitiveProps, PrimitiveState, PropBag, RenderProps } from '../primitives/foundation/contract';

// Internal: not part of the public API. Shared by the components that are built
// on the Base Component Contract with parts (Card, Alert, Avatar, ...).

/** Thrown when a part renders outside its root (CF-15); same code and wording as `specification/prototype/errors.ts`. */
export class OrphanPartError extends Error {
  readonly code = 'ABMEX_ORPHAN_PART';
  constructor(readonly component: string, readonly part: string) {
    super(`${component}.${part} must be rendered inside <${component}> (ABMEX_ORPHAN_PART)`);
    this.name = 'OrphanPartError';
  }
}

export type PartOwnProps = PartAppearance<PrimitiveState>;
export type PartProps<C extends ElementType> = PrimitiveProps<C, PartOwnProps, PrimitiveState>;
export type Part<D extends ElementType> = PrimitiveComponent<D, PartOwnProps, PrimitiveState>;

export interface PartSpec {
  /** `data-slot` value. */
  slot: string;
  /** Element rendered when the consumer gives no `as`. */
  element: ElementType;
  /** Engine part that supplies behaviour and base styling; it must accept a DOM `render` function. */
  engine?: ElementType;
  /** Token utilities applied unless unstyled. */
  className?: string;
}

/**
 * Renders one part on the Base Component Contract. With an engine, the engine
 * keeps its behaviour in every mode: `as` and `unstyled` are applied through
 * the engine's DOM `render` hook, so the element changes and the engine's own
 * classes are dropped without losing focus, ARIA or state handling.
 */
export function usePart(input: PropBag, spec: PartSpec, inheritedUnstyled = false, engineProps?: PropBag, forced?: PropBag) {
  const { as, unstyled: own, ...rest } = input as RenderProps;
  const unstyled = own ?? inheritedUnstyled;
  const element = as ?? spec.element;
  const root = useRoot(rest as RenderProps, { unstyled }, spec.engine ?? element, {
    'data-slot': spec.slot,
    className: unstyled ? undefined : spec.className,
    ...engineProps,
  });
  if (spec.engine) {
    const { className, children: _children, style: _style, ref: _ref, ...attributes } = root.props;
    // Engines filter unknown DOM attributes (a RAC separator drops `title`); put plain attributes back.
    const dropped: PropBag = {};
    for (const [key, value] of Object.entries(attributes)) {
      // Only HTML-shaped names: an engine prop such as `textValue` must never reach the DOM.
      if (/^(aria-|data-)|^[a-z]+$/.test(key) && typeof value !== 'function' && typeof value !== 'object' && !(engineProps && key in engineProps)) dropped[key] = value;
    }
    root.props.render = (domProps: PropBag) => createElement(element, {
      ...dropped,
      ...domProps,
      ...forced,
      'data-slot': root.props['data-slot'],
      className: unstyled ? className : domProps.className,
    });
  } else if (forced) Object.assign(root.props, forced);
  return { ...root, unstyled };
}

export interface Scope<T> { Context: Context<T | null>; useScope: (part: string) => T }

/** Presence context for one compound; parts read it and throw when it is absent. */
export function createScope<T extends { unstyled: boolean }>(component: string): Scope<T> {
  const Context = createContext<T | null>(null);
  return {
    Context,
    useScope(part) {
      const ctx = use(Context);
      if (!ctx) throw new OrphanPartError(component, part);
      return ctx;
    },
  };
}

/** A part with no state of its own beyond the root's `unstyled`. */
export function createPart<D extends ElementType, T extends { unstyled: boolean }>(scope: Scope<T>, name: string, spec: PartSpec & { element: D }): Part<D> {
  const PartComponent = (input: PropBag) => usePart(input, spec, scope.useScope(name).unstyled).render();
  PartComponent.displayName = name;
  return PartComponent as unknown as Part<D>;
}
