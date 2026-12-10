// Shared assertions for component tests (not shipped: excluded from the build).
// CF-02 + OD-6: one element per manifest part, each carrying its abmex-* class,
// and no react-aria-* class anywhere.
import { expect } from 'vitest';

// jsdom lacks CSS.escape, which RAC's focus management calls; browsers have it.
if (!globalThis.CSS?.escape) Object.assign(globalThis, { CSS: { escape: (value: string) => value.replace(/([^\w-])/g, '\\$1') } });
// jsdom lacks the Web Animations API, which RAC's shared element transitions call.
if (typeof Element !== 'undefined' && !Element.prototype.getAnimations) Element.prototype.getAnimations = () => [];
// jsdom lacks matchMedia and IntersectionObserver, which RAC's Sheet uses for motion and snap points.
if (typeof window !== 'undefined' && !window.matchMedia) {
  window.matchMedia = (query: string) => ({ matches: false, media: query, onchange: null, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {}, dispatchEvent: () => false }) as MediaQueryList;
}
// jsdom lacks ResizeObserver, which useOverflowEdges calls.
if (typeof globalThis.ResizeObserver === 'undefined') {
  Object.assign(globalThis, { ResizeObserver: class { observe() {} unobserve() {} disconnect() {} } });
}
if (typeof globalThis.IntersectionObserver === 'undefined') {
  Object.assign(globalThis, { IntersectionObserver: class { observe() {} unobserve() {} disconnect() {} takeRecords() { return []; } } });
}

interface Manifest { name: string; parts: string[]; partMap: Record<string, string> }

/** `abmex-<Name>` for Root, `abmex-<Name>-<Part>` for parts. */
export function identityOf(manifest: Manifest, slot: string): string {
  const part = Object.entries(manifest.partMap).find(([, value]) => value === slot)?.[0];
  if (!part) throw new Error(`data-slot ${slot} is not in ${manifest.name}'s partMap`);
  return part === 'Root' ? `abmex-${manifest.name}` : `abmex-${manifest.name}-${part}`;
}

/** Asserts the rendered parts of `manifest` inside `container`; returns the set of slots found. */
export function expectAnatomy(container: Element, manifest: Manifest, options: { all?: boolean } = {}): Set<string> {
  const found = new Set<string>();
  for (const el of container.querySelectorAll('[data-slot]')) {
    const slot = el.getAttribute('data-slot')!;
    if (!manifest.parts.includes(slot)) continue; // a composed component's own slot inside a part
    found.add(slot);
    expect(el.classList, slot).toContain(identityOf(manifest, slot));
  }
  expect(container.querySelectorAll('[class*="react-aria-"]')).toHaveLength(0);
  if (options.all) expect(found).toEqual(new Set(manifest.parts));
  return found;
}
