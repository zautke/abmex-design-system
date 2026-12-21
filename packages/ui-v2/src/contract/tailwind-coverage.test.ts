// Tailwind coverage (owner directive 2026-12-10, EVIDENCE.md "tailwind"): the item
// lists are DERIVED at test time from the installed packages, never copied:
//  (a) every RAC state attribute: each `@selector [data-…]` in a `*RenderProps`
//      interface of react-aria-components' .d.ts files;
//  (b) every variant tailwindcss-react-aria-components registers (its handler,
//      run against a recording addVariant);
//  (c) every token the theme CSS declares.
// Each item must be used by a ui-v2 recipe (plugin variant, or data-[…]: where
// the plugin has none), reach a Tailwind utility, or carry a declined reason
// below. docs/verification/tailwind.md is generated from the same rows
// (ABMEX_WRITE_MATRIX=1 pnpm vitest run tailwind-coverage) and must stay current.
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, relative, resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

const ROOT = process.cwd();
const SRC = resolve(ROOT, 'packages/ui-v2/src');
const THEMES = resolve(ROOT, 'packages/themes/src/phosphor');
const MATRIX = resolve(ROOT, 'docs/verification/tailwind.md');
const fromUi = createRequire(resolve(ROOT, 'packages/ui-v2/package.json'));
const fromThemes = createRequire(resolve(ROOT, 'packages/themes/package.json'));
const RAC_DIR = dirname(fromUi.resolve('react-aria-components/package.json'));
const RAC_TYPES = resolve(RAC_DIR, 'dist/types/src');
const PLUGIN_DIR = dirname(fromThemes.resolve('tailwindcss-react-aria-components/package.json'));
const version = (dir: string) => JSON.parse(readFileSync(resolve(dir, 'package.json'), 'utf8')).version as string;

// ---------------------------------------------------------------- (b) plugin variants
type Variant = { name: string; attr: string; value?: string };
export function pluginVariants(): Variant[] {
  const mod = fromThemes('tailwindcss-react-aria-components');
  const plugin = mod.__isOptionsFunction ? mod({}) : mod;
  const out: Variant[] = [];
  plugin.handler({
    addVariant(name: string, selector: unknown) {
      const m = /\[data-(?!rac\])([a-z-]+)(?:=\\?"([^"\\]+)\\?")?\]/.exec(JSON.stringify(selector));
      if (m) out.push({ name, attr: m[1]!, value: m[2] });
    },
  });
  return out;
}

// ---------------------------------------------------------------- (a) RAC state attributes
type State = { module: string; iface: string; attr: string; values: string[]; selector: string };
/** Interface name -> modules whose interfaces extend it (ListBoxItemRenderProps extends Collection's ItemRenderProps). */
export function extenders(): Map<string, Set<string>> {
  const out = new Map<string, Set<string>>();
  for (const file of readdirSync(RAC_TYPES).filter((f) => f.endsWith('.d.ts'))) {
    for (const m of readFileSync(resolve(RAC_TYPES, file), 'utf8').matchAll(/export interface \w+ extends ([^{]+)\{/g)) {
      for (const base of m[1]!.matchAll(/\b(\w+RenderProps)\b/g)) {
        if (!out.has(base[1]!)) out.set(base[1]!, new Set());
        out.get(base[1]!)!.add(file.replace(/\.d\.ts$/, ''));
      }
    }
  }
  return out;
}
export function racStates(): State[] {
  const out: State[] = [];
  for (const file of readdirSync(RAC_TYPES).filter((f) => f.endsWith('.d.ts')).sort()) {
    const text = readFileSync(resolve(RAC_TYPES, file), 'utf8');
    for (const m of text.matchAll(/export interface (\w+RenderProps)\b[^{]*\{([\s\S]*?)\n\}/g)) {
      for (const s of m[2]!.matchAll(/@selector (\[data-([a-z-]+)(?:="([^"]*)")?\])/g)) {
        const values = s[3] && !s[3].includes('...') ? s[3].split('|').map((v) => v.trim()) : [];
        out.push({ module: file.replace(/\.d\.ts$/, ''), iface: m[1]!, attr: s[2]!, values, selector: s[1]! });
      }
    }
  }
  return out;
}

// ---------------------------------------------------------------- ui-v2 sources
type Source = { path: string; lines: string[] };
const sources: Source[] = [];
for (const area of ['components', 'experimental']) {
  for (const dir of readdirSync(resolve(SRC, area))) {
    for (const f of readdirSync(resolve(SRC, area, dir))) {
      if (!/\.tsx?$/.test(f) || /\.(stories|test)\.tsx?$/.test(f)) continue;
      const path = resolve(SRC, area, dir, f);
      sources.push({ path, lines: readFileSync(path, 'utf8').split('\n') });
    }
  }
}
const rel = (p: string) => relative(ROOT, p);
const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
/** First recipe line using one of the class variants (`selected:`, `group-empty:`, `data-[position=top]:`). */
export function findUse(files: Source[], variants: string[]): string | null {
  const re = new RegExp(`(?<![\\w-])(?:(?:group|in|not|peer)-)?(?:${variants.map(esc).join('|')}):`);
  for (const f of files) {
    const i = f.lines.findIndex((l) => !/^\s*(\/\/|\*)/.test(l) && re.test(l));
    if (i >= 0) return `${rel(f.path)}:${i + 1}`;
  }
  return null;
}
/** An import of RAC contexts only (FormSection hands `isDisabled` through them) does not render the component. */
const contextsOnly = (line: string) => /^import \{([^}]*)\}/.exec(line)?.[1]!.split(',').map((n) => n.trim()).filter(Boolean).every((n) => /Context$/.test(n)) ?? false;
const filesFor = (module: string) => sources.filter((s) => s.lines.some((l) => l.includes(`from 'react-aria-components/${module}'`) && !contextsOnly(l)));
function storyId(file: string): string {
  const dir = dirname(resolve(ROOT, file));
  const story = readdirSync(dir).find((f) => f.endsWith('.stories.tsx'));
  const title = story && /title:\s*'([^']+)'/.exec(readFileSync(resolve(dir, story), 'utf8'))?.[1];
  return title ? `${title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')}--docs` : '(no story)';
}

// ---------------------------------------------------------------- declined reasons
// (a) A state RAC exposes that the ABMEX recipe gives no look of its own. Keyed
// by attribute; `Iface:attr` overrides. The variant stays available to consumers.
export const NO_LOOK = 'ABMEX gives this state no look of its own (STYLEGUIDE 4: style a state only where the design changes); consumers style it with the variant';
const STATE_DECLINED: Record<string, string> = {
  'focus-visible': 'The focus ring comes from the theme base layer (`:where(:focus-visible)` outline in phosphor.tailwind.css) on every focusable element; a recipe adds focus-visible: only where the ring needs another shape (STYLEGUIDE 11)',
  hovered: NO_LOOK,
  pressed: NO_LOOK,
  disabled: 'Disabled is dimmed where the recipe styles the control (disabled:opacity-disabled on the field, item or button); this element has no extra disabled look',
  invalid: 'Invalid shows on the field border (invalid: in Input, Group, DateInput) and in FieldError; this wrapper has no look of its own',
  open: 'The open state shows as the popover itself and the Select indicator (open:rotate-180); this element has no look of its own',
  empty: 'An empty collection shows its renderEmptyState content; no styled state (SearchField uses group-empty:)',
  'drop-target': 'The drop target shows on the item or DropZone (drop-target:); the collection root has no look of its own',
  current: 'Current is styled on Link (current:) and on ProgressList and Wizard steps; this element shows it through aria-current only',
  selected: NO_LOOK,
  expanded: 'Expansion shows on the chevron (expanded:, in-expanded:); this element has no look of its own',
  'focus-within': 'Focus-within is styled on Group and DateInput (focus-within:); this wrapper has no look of its own',
  placeholder: 'The placeholder look is on SelectValue and date segments (placeholder-shown:); this element has no look of its own',
  entering: 'Only overlays animate (Popover, Tooltip, Modal, Sheet: entering:animate-in); tab and wizard panels swap without animation',
  exiting: 'Only overlays animate (exiting:animate-out); tab and wizard panels swap without animation',
  orientation: 'Orientation is styled where it changes the layout (Tabs, Toolbar, Slider, Separator, RadioGroup, ToggleButtonGroup: orientation-*:); collections lay out by the consumer\'s class',
  'CalendarCellRenderProps:selection-start': 'Styled by RangeCalendar\'s cell recipe (selection-start:), the only calendar with a range',
  'CalendarCellRenderProps:selection-end': 'Styled by RangeCalendar\'s cell recipe (selection-end:), the only calendar with a range',
  required: 'Required is shown by the label text and aria-required, not by a styled state (STYLEGUIDE 4)',
  readonly: 'Read-only fields keep the editable look; RAC still blocks edits. Available as read-only:',
  focused: 'The focus indicator is focus-visible (STYLEGUIDE 11); plain focus has no look except on fields and segments, where it is styled',
  'focus-visible-within': 'No plugin variant; the inner control draws its own focus-visible ring',
  'focus-visible-within-row': 'No plugin variant; the row draws its own focus-visible ring',
  level: 'Tree depth is applied as --tree-item-level padding, not a state variant (no plugin variant)',
  inert: 'No plugin variant; inert content is not styled',
  today: 'No plugin variant; ABMEX marks no "today" style in the calendar recipe',
  channel: 'No plugin variant; the channel is shown by the gradient RAC paints',
  trigger: 'No plugin variant; the popover looks the same for every trigger',
  'stack-index': 'No plugin variant; toast stacking is RAC layout',
  'swipe-direction': 'No plugin variant; ABMEX toasts are not swipe-dismissed in the recipe',
  'has-descendants': 'No plugin variant; the tree row looks the same with or without children (the chevron shows them)',
  'current-ancestor': 'No plugin variant; NavigationTree marks only the current item',
  'tree-column': 'No plugin variant; tree columns are not styled separately',
  'outside-visible-range': 'Cells outside the visible range are hidden with outside-month:; the range state itself has no look',
  'has-child-items': 'The tree chevron shows children; the row has no separate look',
  'has-submenu': 'The submenu chevron shows it; the item has no separate look',
  'allows-dragging': 'Drag affordance is the item content; no separate look',
  'allows-removing': 'The remove button shows it; the tag has no separate look',
  'selection-mode': 'Single and multiple selection look the same in the recipe',
  layout: 'Stack and grid layout are set by the consumer class, not a state look',
  'sort-direction': 'The sort indicator icon shows the direction; the column has no separate look',
  'resizable-direction': 'The resizer is drawn the same in every direction',
  placement: 'Placement drives the entering slide on Popover and Tooltip; other overlays look the same on every side',
  completed: 'Styled with data-completed: on ProgressList and Wizard (no plugin variant); other components have no completed look',
  position: 'Sheet styles data-[position=…]: (no plugin variant)',
};

// A RAC module ABMEX does not wrap with a recipe.
const MODULE_DECLINED: Record<string, string> = {
  DragAndDrop: 'DropIndicator is not wrapped: ABMEX collections use RAC\'s default drop indicator; consumers style it with drop-target:',
  OverlayArrow: 'OverlayArrow is not wrapped: ABMEX overlays draw no arrow (STYLEGUIDE, Phosphor hairlines)',
};
const REEXPORT = 'RAC component re-exported unchanged (contract section 5): ABMEX adds no look, consumers style the state with the variant';

// (b) A plugin variant no ui-v2 recipe uses.
const VARIANT_DECLINED: Record<string, string> = {};
for (const v of ['allows-removing', 'allows-dragging', 'has-submenu', 'has-child-items', 'required', 'read-only', 'outside-visible-range', 'active',
  'layout-grid', 'layout-stack', 'selection-single', 'selection-multiple', 'resizable-right', 'resizable-left', 'resizable-both', 'sort-ascending', 'sort-descending',
  'type-year', 'type-month', 'type-day', 'empty']) VARIANT_DECLINED[v] = 'No ABMEX recipe gives this state a look (see the matching state rows); available to consumers';
VARIANT_DECLINED.active = 'RAC sets data-active only on a few elements (none styled by ABMEX); pressed: is the press state (STYLEGUIDE 4)';
VARIANT_DECLINED.empty = 'Used as group-empty: (SearchField); no element styles its own emptiness';

// (c) Tokens that are not a component's to use.
function tokenDeclined(name: string, file: string, identities: Set<string>): string | null {
  if (identities.has(name)) return 'Layer 1 identity: components use the role that aliases it, never the identity (STYLEGUIDE 3, TOKENS.md)';
  if (/-duration$/.test(name) && name !== '--duration') return 'Deprecated alias of --duration-<name> (TOKENS.md, one name per value)';
  if (name === '--theme-attribute') return 'Read by createThemeController, not a style value';
  if (file === 'cev.tokens.css') return null;
  return null;
}

/** covered when a recipe uses it, declined when a reason exists, otherwise MISSING. */
export const classify = (use: string | null, decline: string | null, label: string) => (use || decline ? label : 'MISSING');

// ---------------------------------------------------------------- rows
type Row = { section: 'a' | 'b' | 'c'; item: string; source: string; impl: string; story: string; status: string };
export function rows(): Row[] {
  const variants = pluginVariants();
  const out: Row[] = [];
  const racVer = version(RAC_DIR);
  const ext = extenders();
  for (const s of racStates()) {
    const names = variants.filter((v) => v.attr === s.attr && (!v.value || !s.values.length || s.values.includes(v.value))).map((v) => v.name);
    const forms = [...names, `data-${s.attr}`, `data-\\[${s.attr}`].map((f) => f.replace('data-\\[', 'data-['));
    const files = [...new Set([s.module, ...(ext.get(s.iface) ?? [])])].flatMap(filesFor);
    const use = files.length ? findUse(files, [...names, `data-${s.attr}`, ...s.values.map((v) => `data-[${s.attr}=${v}]`)]) : null;
    const reexport = files.length > 0 && files.every((f) => f.path.endsWith('index.ts'));
    const decline = STATE_DECLINED[`${s.iface}:${s.attr}`] ?? (files.length ? null : MODULE_DECLINED[s.module]) ?? (reexport ? REEXPORT : null) ?? STATE_DECLINED[s.attr] ?? null;
    out.push({
      section: 'a', item: `${s.iface} \`${s.selector.replace(/\|/g, '\\|')}\``,
      source: `react-aria-components@${racVer} dist/types/src/${s.module}.d.ts (${s.iface}); react-aria.adobe.com/${s.module}.md, API`,
      impl: use ?? (files.length ? `${rel(files[0]!.path)} (no state class)` : 'no ui-v2 wrapper of this module'),
      story: files.length ? storyId(rel(files[0]!.path)) : '—',
      status: classify(use, decline, use ? `covered: ${names.length ? names.join(', ') : forms[1]}` : `declined: ${decline}${names.length ? ` (variant ${names.join(', ')})` : ''}`),
    });
  }
  for (const v of variants) {
    const use = findUse(sources, [v.name]);
    out.push({ section: 'b', item: `\`${v.name}:\``, source: `tailwindcss-react-aria-components@${version(PLUGIN_DIR)} src/index.js → [data-${v.attr}${v.value ? `="${v.value}"` : ''}]`,
      impl: use ?? '—', story: use ? storyId(use.split(":")[0]!) : '—', status: use ? 'covered' : VARIANT_DECLINED[v.name] ? `declined: ${VARIANT_DECLINED[v.name]}` : 'MISSING' });
  }
  const tw = ['phosphor.tailwind.css', 'react-aria.tailwind.css'].map((f) => ({ f, lines: readFileSync(resolve(THEMES, f), 'utf8').split('\n') }));
  for (const file of ['phosphor.tokens.css', '../cev/cev.tokens.css', 'motion.css', 'scale.css']) {
    const css = readFileSync(resolve(THEMES, file), 'utf8');
    const ids = new Set([...(css.split('theme-editor: identities')[1]?.split('identities-end')[0] ?? '').matchAll(/^\s*(--[a-z0-9-]+):/gm)].map((m) => m[1]!));
    for (const name of [...new Set([...css.matchAll(/^\s*(--[a-z0-9-]+):/gm)].map((m) => m[1]!))]) {
      const declined = tokenDeclined(name!, file, ids);
      let where: string | null = null, utility = '';
      if (name === '--font-sans' || name === '--font-mono') {
        // Tailwind's own theme keys: the unlayered token wins over Tailwind's layered default.
        const lines = tw[0]!.lines, i = lines.findIndex((l) => l.includes('--font-sans / --font-mono'));
        where = `packages/themes/src/phosphor/phosphor.tailwind.css:${i + 1}`; utility = name.replace('--', '');
      }
      for (const { f, lines } of where ? [] : tw) {
        const i = lines.findIndex((l) => l.includes(`var(${name})`) && /^\s*(--|@utility)/.test(l));
        if (i < 0) continue;
        const key = /^\s*(--[a-z0-9-]+):/.exec(lines[i]!)?.[1] ?? '';
        utility = /@utility ([\w-]+)/.exec(lines[i]!)?.[1] ?? utilityOf(key);
        where = `packages/themes/src/phosphor/${f}:${i + 1}`;
        break;
      }
      out.push({ section: 'c', item: `\`${name}\` (${file.replace('../cev/', '')})`, source: `packages/themes/src/${file.replace('../', '').replace(/^(?!cev)/, 'phosphor/')}`,
        impl: where ?? '—', story: where ? 'abmex-tokens-*' : '—', status: where ? `covered: ${utility}` : declined ? `declined: ${declined}` : 'MISSING' });
    }
  }
  return out;
}
const NAMESPACES: [string, string][] = [['--color-', 'bg-/text-/border-'], ['--radius-', 'rounded-'], ['--shadow-', 'shadow-'], ['--font-weight-', 'font-'],
  ['--font-', 'font-'], ['--tracking-', 'tracking-'], ['--ease-', 'ease-'], ['--border-width-', 'border-'], ['--outline-width-', 'outline-'],
  ['--outline-offset-', 'outline-offset-'], ['--ring-width-', 'ring-'], ['--ring-offset-width-', 'ring-offset-'], ['--animation-duration-', 'animation-duration-'], ['--text-', 'text-']];
function utilityOf(key: string): string {
  const hit = NAMESPACES.find(([ns]) => key.startsWith(ns));
  return hit ? hit[1] + key.slice(hit[0].length) : key;
}

export function matrix(all: Row[]): string {
  const count = (s: Row['section'], st: string) => all.filter((r) => r.section === s && r.status.startsWith(st)).length;
  const head = (s: Row['section']) => `${all.filter((r) => r.section === s).length} items: ${count(s, 'covered')} covered, ${count(s, 'declined')} declined, ${count(s, 'MISSING')} missing`;
  const table = (s: Row['section']) => ['| item | primary source | ABMEX implementation | Storybook | status |', '|---|---|---|---|---|',
    ...all.filter((r) => r.section === s).map((r) => `| ${r.item} | ${r.source} | ${r.impl} | ${r.story} | ${r.status.replace(/\|/g, '\\|')} |`)].join('\n');
  return `# Tailwind coverage: React Aria states, plugin variants, tokens

Generated by \`packages/ui-v2/src/contract/tailwind-coverage.test.ts\` (\`ABMEX_WRITE_MATRIX=1 pnpm vitest run tailwind-coverage\`); the test fails when this file is stale or any row is missing.
Packages: react-aria-components ${version(RAC_DIR)}, tailwindcss-react-aria-components ${version(PLUGIN_DIR)}. Docs pages are react-aria.adobe.com/<module>.md (React Aria MCP \`get_react_aria_page_info\`, section API, checked 2026-12-10; Collection, ColorThumb, DragAndDrop, Input, OverlayArrow and SharedElementTransition have no page of their own, so their row cites the .d.ts only).
Storybook ids are the component's docs entry (Storybook MCP \`docs-list\`).

## (a) React Aria state attributes → plugin variant in a ui-v2 recipe

${head('a')}

${table('a')}

## (b) tailwindcss-react-aria-components variants → where used

${head('b')}

${table('b')}

## (c) Tokens → Tailwind utility

${head('c')}

${table('c')}
`;
}

describe('Tailwind coverage', () => {
  const all = rows();
  it('derives the item lists from the installed packages', () => {
    expect(racStates().length).toBeGreaterThan(250);
    expect(pluginVariants().map((v) => v.name)).toEqual(expect.arrayContaining(['selected', 'hover', 'orientation-vertical', 'placement-top', 'entering']));
  });
  it('every item is covered or declined with a reason', () => {
    expect(all.filter((r) => r.status === 'MISSING').map((r) => `${r.section} ${r.item}`)).toEqual([]);
  });
  it('N: an unstyled state with no reason is reported missing', () => {
    const fake: Source = { path: resolve(SRC, 'x.tsx'), lines: ["const x = 'hover:bg-surface-2';"] };
    expect(findUse([fake], ['selected'])).toBeNull();
    expect(findUse([fake], ['hover'])).toBe('packages/ui-v2/src/x.tsx:1');
    expect(classify(null, STATE_DECLINED['made-up-state'] ?? null, 'declined')).toBe('MISSING');
    expect(classify(null, STATE_DECLINED.required ?? null, "declined")).toBe('declined');
  });
  it('docs/verification/tailwind.md is current', () => {
    const text = matrix(all);
    if (process.env.ABMEX_WRITE_MATRIX) writeFileSync(MATRIX, text);
    expect(readFileSync(MATRIX, 'utf8')).toBe(text);
  });
});
