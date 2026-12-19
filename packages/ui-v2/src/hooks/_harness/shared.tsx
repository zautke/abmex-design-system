// Shared pieces of the hook harnesses: each React Aria hook story renders React
// Aria's own hooks example for its pattern, styled with ABMEX role tokens, and
// rings the element the story's hook builds. Story support only: nothing here
// is exported from the package.
import { createContext, useContext, type ReactNode } from 'react';

const HighlightContext = createContext<string | null>(null);

/** Attributes for the element `hook` builds: `data-highlighted` when the story is about that hook. */
export function useMark(hook: string) {
  const current = useContext(HighlightContext);
  return { 'data-hook': hook, 'data-highlighted': current === hook || undefined };
}

export interface HookExampleProps {
  /** The hook the story is about: its element gets the ring. */
  hook: string;
  /** Replaces the default caption, for a hook whose result is not one element. */
  note?: string;
  children: ReactNode;
}

/** Frames a harness and rings the element built by `hook`. */
export function HookExample({ hook, note, children }: HookExampleProps) {
  return (
    <HighlightContext.Provider value={hook}>
      <figure className="m-0 flex flex-col items-start gap-4 text-fg">
        {children}
        <figcaption className="text-xs text-fg-muted">{note ?? `The ring marks the element ${hook} builds.`}</figcaption>
      </figure>
    </HighlightContext.Provider>
  );
}

/** The source of one exported function of a harness module (from `export function <name>` to its closing brace). */
export function partSource(raw: string, name: string): string {
  const start = raw.search(new RegExp(`^export function ${name}\\b`, 'm'));
  if (start < 0) throw new Error(`partSource: no exported function ${name}`);
  const end = raw.indexOf('\n}\n', start);
  return raw.slice(start, end + 2);
}

/**
 * Story parameters for a hook: the docs description and the harness part that calls the hook as the Code panel
 * snippet (Storybook formats the harness module with Prettier when it loads it, see `harnessSource` in
 * apps/storybook/.storybook/main.ts). It is highlighted as TypeScript: the JSX grammar of the Code panel's highlighter drops
 * the line breaks between attributes of a multi-line tag (`<button{...a}{...b}ref={ref}`).
 */
export function hookParameters(description: string, code: string) {
  return { docs: { description: { component: description }, source: { code, language: 'typescript' as const, format: false } } };
}

const focusRing =
  'outline-none data-focus-visible:outline-solid data-focus-visible:outline-focus data-focus-visible:outline-(length:--ring-width) data-focus-visible:outline-offset-(--ring-offset)';
const textFocus =
  'outline-none focus-visible:outline-solid focus-visible:outline-focus focus-visible:outline-(length:--ring-width) focus-visible:outline-offset-(--ring-offset)';

/** Token classes shared by the harnesses. */
export const look = {
  mark: 'data-highlighted:ring-(length:--ring-width) data-highlighted:ring-primary',
  focusRing,
  textFocus,
  button: `inline-flex h-8 cursor-default select-none items-center justify-center gap-2 rounded-base border border-border bg-surface px-3 text-sm text-fg transition-colors duration-fast data-hovered:bg-surface-2 data-pressed:bg-surface-3 data-disabled:opacity-disabled ${focusRing}`,
  label: 'text-sm text-fg',
  description: 'text-xs text-fg-muted',
  error: 'text-xs text-danger',
  input: `h-8 rounded-field border border-border bg-surface px-2 text-sm text-fg placeholder:text-fg-muted ${textFocus}`,
  overlay: 'rounded-base border border-border bg-overlay text-fg shadow-overlay',
  option: `flex cursor-default items-center gap-2 rounded-base px-2 py-1 text-sm text-fg outline-none data-focused:bg-surface-2 data-selected:bg-primary-soft data-selected:text-primary-soft-fg data-disabled:opacity-disabled ${focusRing}`,
  sectionHeading: 'px-2 pt-2 pb-1 text-xs font-medium text-fg-muted',
};
