// Base Component Contract 1.0: the code every @abmex/ui-v2 component shares.
// Text: docs/decisions/base-component-contract-1.0.md. Everything here sits on
// top of React Aria Components (RAC); nothing here re-implements RAC behaviour,
// state, events, ids, focus or ARIA. What ABMEX adds is exactly four things:
// default token styling that the consumer can override or drop (`unstyled`),
// part identity (`data-slot`), defaults for ABMEX-owned props, and a named
// error for a part rendered outside its root.
import clsx, { type ClassValue } from 'clsx';
import { createContext, useContext, useMemo, type CSSProperties, type ReactNode } from 'react';
import { composeRenderProps } from 'react-aria-components/composeRenderProps';
import type { ClassNameOrFunction } from 'react-aria-components';
import { twMerge } from 'tailwind-merge';
import type { ButtonOwnProps } from '../components/Button/Button';
import type { DisclosureOwnProps } from '../components/Disclosure/Disclosure';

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

/** For RAC parts whose `className` is a plain string (Heading, for example). */
export function mergeClassName(className: string | undefined, unstyled: boolean | undefined, identity: string, defaults: string): string {
  return cn(identity, !unstyled && defaults, className);
}

/** A `slotProps` entry: an object, or a function of the component's render state (OD-2). */
export type SlotPropsValue<P, S> = P | ((state: S) => P);

/**
 * Props for a part the component renders by itself (OD-2, MUI model): the
 * consumer's `slotProps` entry wins over the component's own props, except
 * `className` (merged, consumer wins Tailwind conflicts) and `style` (merged
 * property by property, consumer wins).
 */
export function mergeSlotProps<P extends { className?: string; style?: CSSProperties }, S>(
  own: P,
  slot: SlotPropsValue<Partial<P>, S> | undefined,
  state: S,
): P {
  const consumer: Partial<P> = (typeof slot === 'function' ? slot(state) : slot) ?? {};
  const merged = { ...own, ...consumer };
  const className = cn(own.className, consumer.className);
  if (className) merged.className = className;
  if (own.style || consumer.style) merged.style = { ...own.style, ...consumer.style };
  return merged;
}

/**
 * Scoped defaults for ABMEX-owned props only (variant, size, unstyled). RAC's
 * props are defaulted through RAC's own contexts (`ButtonContext`, `Provider`),
 * never through this one, so the two mechanisms never hold the same key.
 * Each component registers its keys here.
 */
export interface ComponentDefaults {
  Button?: ButtonOwnProps;
  Disclosure?: DisclosureOwnProps;
}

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
