// Type parity with React Aria Components (independent audit, G8): for every ui-v2 component that
// wraps a RAC component, every prop RAC accepts is accepted by ui-v2 with a type at least as wide.
// The check itself is a type: this test writes __tests__/rac-props-parity.ts, one line per pair,
// and `tsc --noEmit` (the package's typecheck) fails on a dropped or narrowed prop. The pairs are
// derived, not hand-listed: roots are the names the package root and RAC both export; parts come
// from __tests__/parts/parts.json, whose labels are RAC's names for the parts.
// After a deliberate change to the exports or the parts map: `pnpm exec vitest run -u <this file>`.
import { resolve } from 'node:path';
import * as RAC from 'react-aria-components';
import { describe, expect, it } from 'vitest';
import * as root from '../index';
import parts from './__tests__/parts/parts.json';

// A function or an exotic component; RAC's layout classes (GridLayout …) are classes, not components.
const isComponent = (value: unknown) => (typeof value === 'function' && !/^class\s/.test(Function.prototype.toString.call(value))) || (typeof value === 'object' && value !== null && '$$typeof' in value);
const racComponents = new Set(Object.entries(RAC).filter(([name, value]) => /^[A-Z]/.test(name) && !name.endsWith('Context') && isComponent(value)).map(([name]) => name));

/** Part labels that are a role in the anatomy, not a RAC export: the RAC component the part is. */
const ROLE: Record<string, string> = {
  Previous: 'Button', Next: 'Button', Close: 'Button', Trigger: 'Button', Increment: 'Button', Decrement: 'Button', Remove: 'Button', Chevron: 'Button',
  Description: 'Text', ErrorMessage: 'Text', Title: 'Heading', Start: 'DateInput', End: 'DateInput',
  // A toast's title is RAC's Text in the `title` slot, not a Heading.
  'Toast.Title': 'Text',
  // A form section's title is the fieldset's native <legend>, not a RAC Heading.
  'FormSection.Title': '',
  // SearchComboBox names its parts by role: the field, the live status line, the result list.
  'SearchComboBox.Field': 'SearchField', 'SearchComboBox.Status': 'Text', 'SearchComboBox.List': 'ListBox',
  'Sidebar.Trigger': 'Button',
};
/** Labels (or `Root.Part` paths) with no RAC counterpart, with the reason. */
const LAYOUT_CLASS = 'a Virtualizer layout class (RAC\'s object, held identical by exports-coverage.test.ts), not a component with props';
const NOT_RAC: Record<string, string> = {
  Indicator: 'an ABMEX Icon, not a RAC component',
  ListLayout: LAYOUT_CLASS,
  GridLayout: LAYOUT_CLASS,
  TableLayout: LAYOUT_CLASS,
  WaterfallLayout: LAYOUT_CLASS,
  // SearchResultCard has no RAC counterpart: its parts are ABMEX elements, keyed by path because
  // Header and Title are also RAC names (Header, and Heading by role) that these parts are not.
  'SearchResultCard.Header': 'an ABMEX <div>, not RAC Header',
  'SearchResultCard.Marker': 'the ABMEX StatusDot, which has no RAC counterpart',
  'SearchResultCard.Title': 'an ABMEX <span>, not RAC Heading',
  'SearchResultCard.Score': 'an ABMEX <span>',
  'SearchResultCard.Snippet': 'an ABMEX <p>',
  'SearchResultCard.Meta': 'an ABMEX <dl>',
  'SearchResultCard.MetaItem': 'an ABMEX <dt> and <dd> pair',
  // FormSection is a native <fieldset>; RAC has no fieldset, legend or section layout.
  'FormSection.Title': 'the native <legend> of a <fieldset>; RAC has no fieldset',
  'FormSection.Content': 'a layout <div> inside a <fieldset>; RAC has no fieldset',
  'FormSection.Actions': 'a layout <div> inside a <fieldset>; RAC has no fieldset',
  // Sidebar has no RAC counterpart; only its Trigger is a RAC component as it is.
  'Sidebar.Header': 'an ABMEX <div>, not RAC Header',
  'Sidebar.Content': 'an ABMEX <div>, the scroll container',
  'Sidebar.Footer': 'an ABMEX <div>',
  'Sidebar.Group': 'an ABMEX <div role="group">, not RAC Group (no focus or hover state)',
  'Sidebar.GroupLabel': 'an ABMEX <div>',
  'Sidebar.Item': 'an ABMEX row: a RAC Link or Button by `href`, beside a trailing cell',
  'Sidebar.Rail': 'an ABMEX separator on useMove; RAC Separator is static',
  // Glyph's ready-made glyphs are ABMEX <svg> elements; RAC ships no icons.
  ...Object.fromEntries(['X', 'Plus', 'Search', 'Pencil', 'Trash', 'MoreVertical', 'MessageSquare', 'Eye', 'EyeOff', 'ExternalLink', 'ArrowUp', 'Square', 'Wrap', 'Columns', 'Copy', 'Check', 'Expand', 'Collapse', 'Hash'].map((name) => [`${name}Glyph`, 'an ABMEX decorative <svg>; RAC has no icons'])),
  ...Object.fromEntries(['CopyButton', 'LineNumbersToggle', 'WrapToggle', 'ExpandToggle'].map((name) => [`CodeBlock.${name}`, 'an ABMEX control on IconButton; RAC has no code block'])),
};
/** Roots that live under src/experimental and are not in the package root. */
const EXPERIMENTAL = new Set(['Toast']);

const racName = (label: string, path: string) => [label, `UNSTABLE_${label}`, ROLE[path] ?? ROLE[label] ?? ''].find((name) => racComponents.has(name));

/** Every (ui-v2 expression, RAC export) pair, or a problem. */
function pairs(rootExports: Record<string, unknown>, map: Record<string, Record<string, string>>) {
  const out: { ui: string; rac: string }[] = [];
  const problems: string[] = [];
  for (const name of Object.keys(rootExports).sort()) if (racComponents.has(name) && isComponent(rootExports[name])) out.push({ ui: `UI.${name}`, rac: name });
  for (const [folder, labels] of Object.entries(map)) {
    for (const [label, path] of Object.entries(labels)) {
      const rac = NOT_RAC[path] ? undefined : racName(label, path);
      if (rac) out.push({ ui: `${EXPERIMENTAL.has(folder) ? folder : 'UI'}.${path}`, rac });
      else if (!(NOT_RAC[path] ?? NOT_RAC[label])) problems.push(`${path}: label ${label} names no RAC component and no reason`);
    }
  }
  return { out, problems };
}

const HEADER = `// GENERATED by ../rac-props-parity.test.ts from the package's exports and parts/parts.json. Do not edit:
// run \`pnpm exec vitest run -u packages/ui-v2/src/contract/rac-props-parity.test.ts\`.
// Each line fails typecheck when ui-v2 drops a prop RAC accepts, or narrows its type.
import type { JSXElementConstructor } from 'react';
import type * as RAC from 'react-aria-components';
import type * as Toast from '../../experimental/Toast';
import type * as UI from '../../index';

type Props<C> = C extends JSXElementConstructor<infer P> ? P : never;
/**
 * The props RAC's component R accepts that ui-v2's component U lacks or types more narrowly.
 * \`key\` is JSX's own attribute (RefAttributes declares it), accepted on every element.
 */
type Gaps<R, U, RP = Omit<Props<R>, 'key'>, UP = Props<U>> = { [K in keyof RP]-?: K extends keyof UP ? ([RP[K]] extends [UP[K]] ? never : K) : K }[keyof RP];
/** Compiles only when there is no gap; the error names the props. */
type Same<G extends never> = G;

// Negative cases: the check reports a dropped prop and a narrowed prop.
// @ts-expect-error \`ref\` is dropped
export type NegativeDropped = Same<Gaps<(props: { id?: string; ref?: { current: null } }) => null, (props: { id?: string }) => null>>;
// @ts-expect-error \`ref\` is narrowed
export type NegativeNarrowed = Same<Gaps<(props: { ref?: HTMLDivElement | HTMLTableElement }) => null, (props: { ref?: HTMLTableElement }) => null>>;

// Props<> reads a generic component at its constraint, so a lost type parameter is checked by one
// instantiation: it fails to compile if TokenField is not generic, or types \`onChange\` with another value.
type Chips = RAC.TokenFieldValue<{ id: string }>;
export type TokenFieldKeepsItsTypeParameter = Same<Gaps<typeof RAC.TokenField<Chips>, typeof UI.TokenField<Chips>>>;

export type Pairs = [
`;

const MAP = Object.fromEntries(Object.entries(parts).filter(([key]) => !key.startsWith('$'))) as Record<string, Record<string, string>>;

describe('RAC props parity (type-level, G8)', () => {
  it('the generated type test lists every root and part that wraps a RAC component', async () => {
    const { out, problems } = pairs(root, MAP);
    expect(problems).toEqual([]);
    expect(out.length).toBeGreaterThan(240);
    const body = out.map(({ ui, rac }) => `  Same<Gaps<typeof RAC.${rac}, typeof ${ui}>>,`).join('\n');
    await expect(`${HEADER}${body}\n];\n`).toMatchFileSnapshot(resolve(process.cwd(), 'packages/ui-v2/src/contract/__tests__/rac-props-parity.ts'));
  });

  it('negative: a part label that names no RAC component needs a recorded reason', () => {
    expect(pairs({}, { Root: { Sparkle: 'Root.Sparkle' } }).problems).toEqual(['Root.Sparkle: label Sparkle names no RAC component and no reason']);
    expect(pairs({}, { Root: { Indicator: 'Root.Indicator', Close: 'Root.Close' } })).toEqual({ out: [{ ui: 'UI.Root.Close', rac: 'Button' }], problems: [] });
    // A path recorded as not RAC is not paired, even when its label is a RAC name (Header).
    expect(pairs({}, { SearchResultCard: { Header: 'SearchResultCard.Header' }, Root: { Header: 'Root.Header' } })).toEqual({ out: [{ ui: 'UI.Root.Header', rac: 'Header' }], problems: [] });
  });
});
