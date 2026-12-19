// Shared plumbing for the overlay and data compounds: root context, part prop
// merging (Base Component Contract `unstyled` and `slotProps`), part markers
// (`data-slot`) and the orphan-part error (CF-15).
import { createContext, use } from 'react';
import type { CSSProperties } from 'react';
import { cn } from '../utils/cn';
import { mergePartProps } from '../primitives/foundation/contract';
import type { PropBag } from '../primitives/foundation/contract';

/** Props a consumer may pass to one part through the root's `slotProps`. */
export type PartSlotProps = { className?: string; style?: CSSProperties } & Record<string, unknown>;

/** The Base Component Contract surface every root in this family accepts. */
export interface CompoundContract<Part extends string> {
  /** Drop the system's styling classes from every part. */
  unstyled?: boolean;
  /** Extra props per part; merged under the part's own props. */
  slotProps?: Partial<Record<Part, PartSlotProps>>;
}

/** What every part receives after merging: its marker and the merged styling. */
export interface PartMarker { 'data-slot': string; className?: string; style?: CSSProperties }

/** Thrown when a part renders outside its root. Same name and code as the spec prototype. */
export class OrphanPartError extends Error {
  override name = 'OrphanPartError';
  readonly code = 'ABMEX_ORPHAN_PART';
  constructor(readonly component: string, readonly part: string) {
    super(`<${component}.${part}> must be rendered inside <${component}>.`);
  }
}

/** Kebab-case `data-slot` value: `dialog-content`, `dropdown-menu-item`. */
const kebab = (name: string) => name.replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase();

export function createCompound<Part extends string, Extra extends object = object>(component: string) {
  type Value = CompoundContract<Part> & Extra;
  const Context = createContext<Value | null>(null);
  const root = kebab(component);
  /** Reads the root's context; throws OrphanPartError when there is none. */
  function useCompound(part: string): Value {
    const value = use(Context);
    if (!value) throw new OrphanPartError(component, part);
    return value;
  }
  /**
   * Merges, lowest first: the system's styling (skipped when unstyled), the
   * root's `slotProps[part]`, then the part's own props. Adds `data-slot`.
   */
  function partProps<P extends object>(value: Value, part: Part, own: P, styling?: string): P & PartMarker {
    const merged = mergePartProps(
      { className: value.unstyled ? undefined : styling },
      value.slotProps?.[part],
      own as PropBag,
    );
    merged['data-slot'] = `${root}-${kebab(part)}`;
    if (typeof merged.className === 'string') merged.className = cn(merged.className);
    return merged as P & PartMarker;
  }
  return { Context, useCompound, partProps, rootSlot: root };
}

export type Side = 'top' | 'right' | 'bottom' | 'left';
export type Align = 'start' | 'center' | 'end';
type Placement = Side | `${'top' | 'bottom'} ${'start' | 'end'}` | `${'left' | 'right'} ${'top' | 'bottom'}`;
/**
 * Floating-content position as the engine spells it: `bottom`, `top start`,
 * `right top`. On the left and right sides the engine names the cross axis
 * `top`/`bottom`, so `start`/`end` are translated.
 */
export function placementOf(side: Side = 'bottom', align: Align = 'center'): Placement {
  if (align === 'center') return side;
  if (side === 'left' || side === 'right') return `${side} ${align === 'start' ? 'top' : 'bottom'}`;
  return `${side} ${align}`;
}

/** Merges the props an engine render prop hands over with a part's own props (part wins). */
export const mergeEngine = (engine: object, own: object) => mergePartProps(engine as PropBag, own as PropBag);
