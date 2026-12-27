// MermaidDiagram: an atom with no RAC counterpart: a Mermaid source drawn as an
// SVG that follows the theme mode. `mermaid` is an optional peer dependency
// loaded on first render, so nothing else in the package pulls it in. Until the
// drawing is ready, and when the source does not parse, the source itself is
// shown, so the content is always readable.
import { useEffect, useId, useRef, useState, type HTMLAttributes, type ReactNode, type Ref } from 'react';
import { useObjectRef } from 'react-aria/useObjectRef';
import { tv } from 'tailwind-variants';
import { cn, mergeSlotProps, useDefaults, type SlotPart, type StyleContract } from '../../contract/contract';

/** MermaidDiagram's look as a recipe, one function per part (OD-1). */
export const mermaidDiagramVariants = tv({
  slots: {
    root: 'my-4 min-w-0 max-w-full rounded-base border border-border bg-surface p-4 text-fg',
    caption: 'mb-2 text-xs text-fg-muted',
    drawing: [
      // The labels are mermaid's to lay out: prose rules around the diagram must not reach them.
      '[&>svg]:mx-auto [&>svg]:max-w-full [&_p]:whitespace-[inherit]',
      // mermaid 13 reads its colours from these; 11 keeps those of its own light or dark theme.
      '[--mermaid-background:var(--surface)] [--mermaid-mainBkg:var(--surface-2)] [--mermaid-nodeBorder:var(--border-strong)] [--mermaid-lineColor:var(--fg-muted)]',
      '[--mermaid-nodeTextColor:var(--fg)] [--mermaid-textColor:var(--fg)] [--mermaid-flowchartEdgeLabelColor:var(--fg)] [--mermaid-dropShadow:none]',
    ],
    source: 'overflow-x-auto font-mono text-xs leading-relaxed',
  },
});
const styles = mermaidDiagramVariants();

export type MermaidDiagramOwnProps = StyleContract;

declare module '../../contract/contract' {
  interface ComponentDefaults { MermaidDiagram?: MermaidDiagramOwnProps }
}

type PartProps = HTMLAttributes<HTMLElement> & SlotPart;

export interface MermaidDiagramProps extends Omit<HTMLAttributes<HTMLElement>, 'children'>, MermaidDiagramOwnProps {
  /**
   * Classes added after the identity class `abmex-MermaidDiagram` and the ABMEX default
   * classes (dropped by `unstyled`).
   * @default 'abmex-MermaidDiagram'
   */
  className?: string;
  /** The Mermaid source. */
  value: string;
  /** The drawing's accessible name, unless the source sets one with `accTitle`; its description is the source. @default 'Diagram' */
  label?: string;
  /** Visible caption above the drawing. */
  caption?: ReactNode;
  /** The colours to draw with. @default the nearest `data-mode`, followed as it changes */
  mode?: 'light' | 'dark';
  /**
   * Mermaid's `securityLevel`. `loose` lets the source put HTML in the page and, with
   * mermaid 11, call global functions from its `click` lines: only for sources you trust.
   * Mermaid 13 does that only with `@mermaid-js/plugin-interactions` registered.
   * @default 'strict'
   */
  securityLevel?: 'strict' | 'loose';
  /** Shown while loading and when the source does not parse. @default the source as plain code */
  renderSource?: (value: string) => ReactNode;
  /** Called when mermaid cannot load, parse or draw the source. */
  onRenderError?: (error: unknown) => void;
  ref?: Ref<HTMLElement>;
  /** The internally rendered parts (OD-2). */
  slotProps?: { caption?: PartProps; drawing?: PartProps; source?: PartProps };
}

type Drawn = { svg: string; bindFunctions?: (element: Element) => void };

/** `mermaid.initialize` is global, so one diagram at a time configures and draws. */
let queue: Promise<unknown> = Promise.resolve();

function draw(id: string, value: string, config: { theme: 'default' | 'dark'; securityLevel: 'strict' | 'loose'; fontFamily: string }): Promise<Drawn> {
  const result = queue.then(async () => {
    const { default: mermaid } = await import('mermaid');
    mermaid.initialize({ startOnLoad: false, ...config });
    // Parse first: a render that fails can leave its measuring element in the page.
    await mermaid.parse(value);
    return mermaid.render(id, value);
  });
  queue = result.catch(() => {});
  return result;
}

/** The nearest `data-mode`; the themes are dark without one. */
const modeAt = (element: Element) => (element.closest('[data-mode]')?.getAttribute('data-mode') === 'light' ? 'light' : 'dark');

export function MermaidDiagram(input: MermaidDiagramProps) {
  const { value, label = 'Diagram', caption, mode, securityLevel = 'strict', renderSource, onRenderError, unstyled, className, ref, slotProps, ...props } = useDefaults('MermaidDiagram', input);
  const id = useId();
  const root = useObjectRef(ref);
  const [found, setFound] = useState<'light' | 'dark'>();
  // `html` is kept as one object: React 19 writes innerHTML again whenever its identity changes, dropping the attributes set below.
  const [drawing, setDrawing] = useState<{ value: string; html: { __html: string }; bind?: Drawn['bindFunctions'] }>();
  const active = mode ?? found;
  const drawingRef = useRef<HTMLDivElement>(null);
  const reportError = useRef(onRenderError);
  useEffect(() => { reportError.current = onRenderError; });

  useEffect(() => {
    if (mode) return;
    const read = () => setFound(modeAt(root.current!));
    read();
    const observer = new MutationObserver(read);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-mode'], subtree: true });
    return () => observer.disconnect();
  }, [mode]);

  // Mermaid writes its colours into the SVG, so a mode change draws again.
  useEffect(() => {
    if (!active) return;
    let stale = false;
    draw(`mermaid-${id.replace(/\W/g, '')}`, value, {
      theme: active === 'dark' ? 'dark' : 'default',
      securityLevel,
      // Resolved: mermaid measures labels outside this element, where a custom property or an inherited font differs.
      fontFamily: getComputedStyle(root.current!).fontFamily,
    }).then(
      ({ svg, bindFunctions }) => { if (!stale) setDrawing({ value, html: { __html: svg }, bind: bindFunctions }); },
      (error: unknown) => {
        if (stale) return;
        setDrawing(undefined);
        reportError.current?.(error);
      },
    );
    return () => { stale = true; };
  }, [value, active, securityLevel, id]);

  // Mermaid returns the diagram's interactions, such as `click` callbacks, for the host to bind once the SVG is in the page.
  useEffect(() => {
    if (!drawingRef.current || !drawing?.bind) return;
    drawing.bind(drawingRef.current);
    // Mermaid 11 appends one empty, absolutely positioned tooltip to <body> and places it only on hover; until then it would make the page scroll.
    const tooltip = document.querySelector<HTMLElement>('body > .mermaidTooltip');
    if (tooltip && !tooltip.style.top) tooltip.style.top = '0';
  }, [drawing]);

  const sourceId = `${id}-source`;
  // On mermaid's own <svg>, not a wrapper with role="img": that would hide the diagram's links from assistive technology.
  useEffect(() => {
    const svg = drawingRef.current?.querySelector('svg');
    if (!svg) return;
    if (!svg.hasAttribute('role')) svg.setAttribute('role', 'img');
    if (!svg.hasAttribute('aria-labelledby')) svg.setAttribute('aria-label', label);
    if (!svg.hasAttribute('aria-describedby')) svg.setAttribute('aria-describedby', sourceId);
  }, [drawing, label, sourceId]);

  const part = (slot: string, identity: string, defaults: string) => ({ 'data-slot': slot, className: cn(identity, !unstyled && defaults) });
  return (
    <figure data-slot="mermaid-diagram" {...props} ref={root} className={cn('abmex-MermaidDiagram', !unstyled && styles.root(), className)}>
      {caption != null && <figcaption {...mergeSlotProps(part('mermaid-diagram-caption', 'abmex-MermaidDiagram-Caption', styles.caption()), slotProps?.caption, undefined)}>{caption}</figcaption>}
      {drawing?.value === value ? (
        <>
          <div
            ref={drawingRef}
            {...mergeSlotProps(part('mermaid-diagram-drawing', 'abmex-MermaidDiagram-Drawing', styles.drawing()), slotProps?.drawing, undefined)}
            // Mermaid's own output, sanitised by it under `securityLevel: 'strict'`.
            dangerouslySetInnerHTML={drawing.html}
          />
          <div id={sourceId} hidden>{value}</div>
        </>
      ) : (
        <div {...mergeSlotProps(part('mermaid-diagram-source', 'abmex-MermaidDiagram-Source', ''), slotProps?.source, undefined)}>
          {renderSource ? renderSource(value) : <pre tabIndex={0} className={unstyled ? undefined : styles.source()}><code>{value}</code></pre>}
        </div>
      )}
    </figure>
  );
}
