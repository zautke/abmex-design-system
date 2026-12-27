// Glyph: a presentational atom with no RAC counterpart: the 24x24 stroke SVG every glyph shares, and the
// generic ones built on it (a close mark, a plus, a magnifier...). Decorative by contract: aria-hidden, drawn
// in currentColor, sized by `className` (rem units; size-4 by default). Put one in an Icon and the Icon sizes it.
// `Glyph` itself takes any SVG shapes as children, so a package can draw its own glyphs on the same base.
import type { ReactNode, Ref, SVGProps } from 'react';
import { mergeClassName, useDefaults, type StyleContract } from '../../contract/contract';

export type GlyphOwnProps = StyleContract;

declare module '../../contract/contract' {
  interface ComponentDefaults { Glyph?: GlyphOwnProps }
}

export interface GlyphProps extends Omit<SVGProps<SVGSVGElement>, 'ref'>, GlyphOwnProps {
  /**
   * Classes added after the identity class `abmex-Glyph` and the ABMEX default
   * classes (dropped by `unstyled`).
   * @default 'abmex-Glyph'
   */
  className?: string;
  /** SVG shapes drawn on the 24x24 grid. */
  children?: ReactNode;
  ref?: Ref<SVGSVGElement>;
}

/** The props of a ready-made glyph: Glyph's, without children (the shapes are the glyph's own). */
export type GlyphShapeProps = Omit<GlyphProps, 'children'>;

export function Glyph(input: GlyphProps) {
  const { unstyled, className, ...props } = useDefaults('Glyph', input);
  return (
    <svg
      data-slot="glyph"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      {...props}
      className={mergeClassName(className, unstyled, 'abmex-Glyph', 'size-4 shrink-0')}
    />
  );
}

export function XGlyph(props: GlyphShapeProps) {
  return <Glyph {...props}><path d="M18 6 6 18" /><path d="m6 6 12 12" /></Glyph>;
}

export function PlusGlyph(props: GlyphShapeProps) {
  return <Glyph {...props}><path d="M5 12h14" /><path d="M12 5v14" /></Glyph>;
}

export function SearchGlyph(props: GlyphShapeProps) {
  return <Glyph {...props}><circle cx="11" cy="11" r="8" /><path d="m21 21-4.3-4.3" /></Glyph>;
}

export function PencilGlyph(props: GlyphShapeProps) {
  return (
    <Glyph {...props}>
      <path d="M21.17 6.81a1 1 0 0 0-3.99-3.99L3.84 16.17a2 2 0 0 0-.5.83l-1.32 4.35a.5.5 0 0 0 .62.62l4.35-1.32a2 2 0 0 0 .83-.5z" />
      <path d="m15 5 4 4" />
    </Glyph>
  );
}

export function TrashGlyph(props: GlyphShapeProps) {
  return (
    <Glyph {...props}>
      <path d="M3 6h18" />
      <path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" />
      <path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2" />
    </Glyph>
  );
}

export function MoreVerticalGlyph(props: GlyphShapeProps) {
  return <Glyph {...props}><circle cx="12" cy="12" r="1" /><circle cx="12" cy="5" r="1" /><circle cx="12" cy="19" r="1" /></Glyph>;
}

export function MessageSquareGlyph(props: GlyphShapeProps) {
  return <Glyph {...props}><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" /></Glyph>;
}

export function EyeGlyph(props: GlyphShapeProps) {
  return <Glyph {...props}><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z" /><circle cx="12" cy="12" r="3" /></Glyph>;
}

export function EyeOffGlyph(props: GlyphShapeProps) {
  return (
    <Glyph {...props}>
      <path d="M9.9 5.2A10 10 0 0 1 12 5c6.5 0 10 7 10 7a17 17 0 0 1-3 3.9M6.6 6.6A17 17 0 0 0 2 12s3.5 7 10 7a10 10 0 0 0 4.4-1" />
      <path d="M9.9 9.9a3 3 0 0 0 4.2 4.2M2 2l20 20" />
    </Glyph>
  );
}

export function ExternalLinkGlyph(props: GlyphShapeProps) {
  return <Glyph {...props}><path d="M15 3h6v6M10 14 21 3M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" /></Glyph>;
}

export function ArrowUpGlyph(props: GlyphShapeProps) {
  return <Glyph {...props}><path d="m5 12 7-7 7 7" /><path d="M12 19V5" /></Glyph>;
}

/** An outlined square; pass `fill="currentColor"` for the filled stop mark. */
export function SquareGlyph(props: GlyphShapeProps) {
  return <Glyph {...props}><rect x="5" y="5" width="14" height="14" rx="2" /></Glyph>;
}

/** Lines of text, the second turning back to the left: word wrap. */
export function WrapGlyph(props: GlyphShapeProps) {
  return <Glyph {...props}><path d="M3 6h18" /><path d="M3 12h15a3 3 0 1 1 0 6h-4" /><path d="m16 16-2 2 2 2" /><path d="M3 18h7" /></Glyph>;
}

/** A frame split into two columns: side by side. */
export function ColumnsGlyph(props: GlyphShapeProps) {
  return <Glyph {...props}><rect x="3" y="3" width="18" height="18" rx="2" /><path d="M12 3v18" /></Glyph>;
}

export function CopyGlyph(props: GlyphShapeProps) {
  return <Glyph {...props}><rect x="8" y="8" width="14" height="14" rx="2" /><path d="M4 16a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2" /></Glyph>;
}

export function CheckGlyph(props: GlyphShapeProps) {
  return <Glyph {...props}><path d="M20 6 9 17l-5-5" /></Glyph>;
}

/** Two chevrons pointing apart: show the whole of something cut short. */
export function ExpandGlyph(props: GlyphShapeProps) {
  return <Glyph {...props}><path d="m7 15 5 5 5-5" /><path d="m7 9 5-5 5 5" /></Glyph>;
}

/** Two chevrons pointing at each other: cut it short again. */
export function CollapseGlyph(props: GlyphShapeProps) {
  return <Glyph {...props}><path d="m7 20 5-5 5 5" /><path d="m7 4 5 5 5-5" /></Glyph>;
}

/** A hash mark: line numbers. */
export function HashGlyph(props: GlyphShapeProps) {
  return <Glyph {...props}><path d="M4 9h16" /><path d="M4 15h16" /><path d="M10 3 8 21" /><path d="m16 3-2 18" /></Glyph>;
}
