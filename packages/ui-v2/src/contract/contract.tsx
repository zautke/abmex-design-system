// Base Component Contract 1.0: the code every @abmex/ui-v2 component shares.
// Text: docs/decisions/base-component-contract-1.0.md. Everything here sits on
// top of React Aria Components (RAC); nothing here re-implements RAC behaviour,
// state, events, ids, focus or ARIA. What ABMEX adds is exactly four things:
// default token styling that the consumer can override or drop (`unstyled`),
// part identity (`data-slot`), defaults for ABMEX-owned props, and a named
// error for a part rendered outside its root.
import clsx, { type ClassValue } from 'clsx';
import { createContext, createElement, useContext, useMemo, type ComponentType, type CSSProperties, type ReactElement, type ReactNode } from 'react';
import { CollectionRendererContext } from 'react-aria-components/CollectionBuilder';
import { composeRenderProps } from 'react-aria-components/composeRenderProps';
import type { ClassNameOrFunction } from 'react-aria-components';
import { extendTailwindMerge } from 'tailwind-merge';

// The theme's type scale. tailwind-merge reads an unknown `text-<name>` as a colour, so without this
// `text-content` would remove the `text-fg` beside it.
const twMerge = extendTailwindMerge({
  extend: { theme: { text: ['display-xl', 'display-lg', 'display-md', 'title', 'content', 'body', 'body-sm', 'label', 'mono', 'mono-sm', 'mono-emphasis'] } },
});

/** Class merge with Tailwind conflict resolution: a later class wins a conflict. */
export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs));
}

/** The ABMEX-owned props every styled component accepts. */
export interface StyleContract {
  /**
   * Drop the ABMEX default classes. Behaviour, ARIA, `data-slot` and RAC's
   * `data-*` state attributes stay; the focus outline from the theme's base
   * layer stays. The consumer's own `className` and `style` still apply.
   */
  unstyled?: boolean;
}

/**
 * The class list of one part: its `abmex-*` identity class (always, OD-6), then
 * ABMEX's default token classes (dropped by `unstyled`), then the consumer's
 * `className`, which may be a string or RAC's state function and wins any
 * Tailwind conflict. RAC's default `react-aria-*` class is never emitted.
 */
export function composeClassName<S>(
  className: ClassNameOrFunction<S> | undefined,
  unstyled: boolean | undefined,
  identity: string,
  defaults: (state: S) => string,
): (state: S & { defaultClassName: string | undefined }) => string {
  return composeRenderProps(className, (consumer: string | undefined, state: S & { defaultClassName: string | undefined }) =>
    cn(identity, !unstyled && defaults(state), consumer),
  );
}

/**
 * Whether a collection root is inside RAC's `Virtualizer`. RAC sets no attribute or render state
 * for it; its renderer context says so. A virtualized root holds one absolutely laid out sizer as
 * tall as the whole collection, so its recipe must not be a padded flex container.
 */
export const useIsVirtualized = (): boolean => Boolean(useContext(CollectionRendererContext).isVirtualized);

/** For RAC parts whose `className` is a plain string (Heading, for example). */
export function mergeClassName(className: string | undefined, unstyled: boolean | undefined, identity: string, defaults: string): string {
  return cn(identity, !unstyled && defaults, className);
}

/**
 * The class list for a part that is itself an ABMEX or RAC component: keeps the
 * consumer's form (a string stays a string, a RAC state function stays a
 * function), so it works for parts whose RAC `className` is string-only too.
 */
export function partClassName(className: string | undefined, unstyled: boolean | undefined, identity: string, defaults: string): string;
export function partClassName<S>(
  className: ClassNameOrFunction<S> | undefined,
  unstyled: boolean | undefined,
  identity: string,
  defaults: string,
): ClassNameOrFunction<S>;
export function partClassName<S>(className: ClassNameOrFunction<S> | undefined, unstyled: boolean | undefined, identity: string, defaults: string) {
  return typeof className === 'function'
    ? composeClassName<S>(className, unstyled, identity, () => defaults)
    : mergeClassName(className, unstyled, identity, defaults);
}

/** A `slotProps` entry: an object, or a function of the component's render state (OD-2). */
export type SlotPropsValue<P, S> = P | ((state: S) => P);

/**
 * Props for a part the component renders by itself (OD-2, MUI model): the
 * consumer's `slotProps` entry wins over the component's own props, except
 * `className` (merged, consumer wins Tailwind conflicts) and `style` (merged
 * property by property, consumer wins).
 */
export function mergeSlotProps<P extends SlotPart, S>(own: P, slot: SlotPropsValue<SlotPart, S> | undefined, state: S): P {
  const consumer: SlotPart = (typeof slot === 'function' ? slot(state) : slot) ?? {};
  const merged: P = { ...own, ...consumer };
  const className = cn(own.className, consumer.className);
  if (className) merged.className = className;
  if (own.style || consumer.style) merged.style = { ...own.style, ...consumer.style };
  return merged;
}

/** What `mergeSlotProps` needs to know about a part's props. */
export interface SlotPart {
  className?: string;
  style?: CSSProperties;
}

/**
 * Scoped defaults for ABMEX-owned props only (variant, size, unstyled). RAC's
 * props are defaulted through RAC's own contexts (`ButtonContext`, `Provider`),
 * never through this one, so the two mechanisms never hold the same key (OD-3).
 * Each component registers its own entry by module augmentation:
 * `declare module '../../contract/contract' { interface ComponentDefaults { Button?: ButtonOwnProps } }`.
 */
export interface ComponentDefaults {}

const DefaultsContext = createContext<ComponentDefaults>({});

/** Nests: an inner provider overrides the outer one key by key. Instance props win over both. */
export function ComponentDefaultsProvider({ defaults, children }: { defaults: ComponentDefaults; children?: ReactNode }) {
  const parent = useContext(DefaultsContext);
  const value = useMemo(() => {
    const merged: Record<string, object | undefined> = { ...parent };
    for (const [name, own] of Object.entries(defaults)) merged[name] = { ...merged[name], ...defined(own) };
    return merged as ComponentDefaults;
  }, [parent, defaults]);
  return <DefaultsContext value={value}>{children}</DefaultsContext>;
}

/** The instance's props over the scoped defaults; an `undefined` instance prop keeps the default. */
export function useDefaults<N extends keyof ComponentDefaults, P extends object>(name: N, props: P): P & NonNullable<ComponentDefaults[N]> {
  const scoped = useContext(DefaultsContext)[name];
  return { ...scoped, ...defined(props) } as P & NonNullable<ComponentDefaults[N]>;
}

function defined<T extends object>(value: T | undefined): Partial<T> {
  const out: Record<string, unknown> = {};
  for (const [key, entry] of Object.entries(value ?? {})) if (entry !== undefined) out[key] = entry;
  return out as Partial<T>;
}

export const ORPHAN_PART = 'ABMEX_ORPHAN_PART' as const;

/** CF-15: a part rendered outside its root. Thrown in development and production. */
export class OrphanPartError extends Error {
  readonly code = ORPHAN_PART;
  constructor(readonly component: string, readonly part: string) {
    super(`${component}.${part} must be rendered inside <${component}> (${ORPHAN_PART})`);
    this.name = 'OrphanPartError';
  }
}

/**
 * A compound's own context: presence (for CF-15) plus the ABMEX-owned root
 * props its parts share. It never carries RAC state or behaviour; parts get
 * those from the contexts RAC's root provides.
 */
export function createCompoundContext<T extends object>(component: string) {
  const Context = createContext<T | null>(null);
  function usePart(part: string): T {
    const value = useContext(Context);
    if (value === null) throw new OrphanPartError(component, part);
    return value;
  }
  return [Context, usePart] as const;
}

/** `TextField` → `text-field`: the `data-slot` spelling of a component or part name. */
export function kebab(name: string): string {
  return name.replace(/(?<!^)([A-Z])/g, '-$1').toLowerCase();
}

export interface PartOptions<P> {
  /**
   * RAC `slot` preset, so the RAC root's slotted context reaches the part (CCC-7). It is the part's
   * default: a `slot` the consumer passes replaces it, as on the RAC component (`null` opts out of the context).
   */
  slot?: string;
  /** The compound recipe's class string for this part. */
  defaults?: string;
  preset?: Partial<P>;
  /** The part wraps a RAC component directly (it takes no `unstyled` prop; the root's applies). */
  rac?: boolean;
  /**
   * The element RAC renders for a part to which it forwards no DOM props (DropIndicator in
   * ListBox, GridList and Tree): `data-slot` is then set through RAC's `render` prop, on that element.
   */
  element?: 'div';
}

/**
 * A dot part that is an ABMEX or RAC component placed in a compound (CCC-5): it checks
 * presence (CF-15), takes the root's `unstyled` unless it sets its own, carries
 * `data-slot="<component>-<part>"` and `abmex-<Component>-<Part>` beside the
 * composed component's own class, and may be preset to a RAC `slot` so the RAC
 * root's slotted context reaches it (CCC-7).
 */
export function partOf<P extends { className?: unknown; unstyled?: boolean }>(
  usePart: (part: string) => StyleContract,
  component: string,
  part: string,
  Component: ComponentType<P>,
  options: PartOptions<P> = {},
): (props: P) => ReactElement {
  const Inner = Component as unknown as ComponentType<Record<string, unknown>>;
  const dataSlot = `${kebab(component)}-${kebab(part)}`;
  const identity = `abmex-${component}-${part}`;
  function Part(props: P) {
    const scope = usePart(part);
    const unstyled = props.unstyled ?? scope.unstyled;
    const className = partClassName(props.className as ClassNameOrFunction<unknown> | undefined, unstyled, identity, options.defaults ?? '');
    const own: Record<string, unknown> = options.rac ? {} : { unstyled };
    if (options.element) {
      const consumer = (props as { render?: (dom: object, state: unknown) => ReactElement }).render;
      own.render = (dom: object, state: unknown) => {
        const slotted = { ...dom, 'data-slot': dataSlot };
        return consumer ? consumer(slotted, state) : createElement(options.element!, slotted);
      };
    }
    const slot = (props as { slot?: string | null }).slot;
    return <Inner {...options.preset} {...props} {...(options.slot && slot === undefined ? { slot: options.slot } : {})} {...own} data-slot={dataSlot} className={className} />;
  }
  Part.displayName = `${component}.${part}`;
  return Part;
}

/**
 * RAC render state as RAC's own data attributes (`isSelected` → `data-selected`),
 * for an element ABMEX renders inside a RAC component (a checkbox box, a switch
 * thumb), so it can be styled by state without a `group` selector (CF-08).
 * It also carries RAC's `data-rac` marker: the React Aria Tailwind variants that
 * share a native name (`hover:`, `disabled:`, `focus-visible:`, `invalid:` …)
 * read the attribute only on a marked element.
 */
export function mirrorState(state: object, names: readonly string[]): Record<`data-${string}`, true | undefined> {
  const out: Record<`data-${string}`, true | undefined> = { 'data-rac': true };
  for (const name of names) {
    out[`data-${kebab(name.replace(/^is/, ''))}`] = (state as Record<string, unknown>)[name] ? true : undefined;
  }
  return out;
}

/**
 * An ABMEX atom on one RAC component (or a RAC-less element), built the one way
 * the contract allows: scoped defaults for ABMEX-owned props, `data-slot` and
 * the `abmex-<Name>` class, the recipe's token classes under the consumer's
 * `className` (string or RAC state function), every other prop passed to RAC
 * untouched (N2). `ownKeys` are the ABMEX-owned props the recipe reads.
 */
export function atomOf<P extends { className?: unknown }, O extends object = object>(
  name: keyof ComponentDefaults & string,
  Component: ComponentType<P>,
  recipe: (own: O) => string,
  ownKeys: readonly (keyof O & string)[] = [],
): (props: P & O & StyleContract) => ReactElement {
  const Inner = Component as unknown as ComponentType<Record<string, unknown>>;
  const identity = `abmex-${name}`;
  const dataSlot = kebab(name);
  function Atom(input: P & O & StyleContract) {
    const { unstyled, className, ...rest } = useDefaults(name, input) as Record<string, unknown> & StyleContract & { className?: ClassNameOrFunction<unknown> };
    const own: Record<string, unknown> = {};
    for (const key of ownKeys) {
      own[key] = rest[key];
      delete rest[key];
    }
    return <Inner data-slot={dataSlot} {...rest} className={partClassName(className, unstyled, identity, recipe(own as O))} />;
  }
  Atom.displayName = name;
  return Atom;
}
