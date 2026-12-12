// @vitest-environment jsdom
// Story-level checks over every ui-v2 story:
// - story index: every component folder has a story module titled ABMEX/UI-v2/<Name>
//   with at least one story, and its manifest (an element-less RAC re-export has none)
//   lists that title;
//   every hook folder has a story module titled ABMEX/UI-v2/Hooks/<hookName>;
// - subcomponents: every part the folder's module exports (dot parts, and its other
//   exported components) has its own story module titled ABMEX/UI-v2/<Name>/<Part>,
//   whose component is that part, as listed in __tests__/parts/parts.json;
// - CF-16 floor: axe finds no violation in any story, styled and unstyled.
//   Color contrast is not computed in jsdom; it is a build gate of the token
//   generator for both modes of every family (TOKENS.md, section 3).
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { createContext } from 'react';
import axe from 'axe-core';
import { act, cleanup, render } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import './__tests__/anatomy';
import * as root from '../index';
import parts from './__tests__/parts/parts.json';
import { storyModules, stories } from './__tests__/stories';

const rootExports: Record<string, unknown> = root;

afterEach(cleanup);

const SRC = resolve(process.cwd(), 'packages/ui-v2/src');
// Alpha components (src/experimental) are titled under Experimental, matching their entry path.
const AREAS = { components: 'ABMEX/UI-v2/', experimental: 'ABMEX/UI-v2/Experimental/' } as const;

type Module = Record<string, unknown>;
const entries = import.meta.glob<Module>(['../components/*/index.ts', '../experimental/*/index.ts'], { eager: true });
const entryOf = (area: string, folder: string) => entries[`../${area}/${folder}/index.ts`] ?? {};
/** Root folder -> { sidebar label -> the export it documents (`Root.Part` or a named export) }. */
const PARTS = Object.fromEntries(Object.entries(parts).filter(([key]) => !key.startsWith('$'))) as Record<string, Record<string, string>>;
// Exports that are not components: a toast queue object and the TokenField value class. RAC's
// contexts (`*Context`, exports-coverage.test.ts) are not parts either.
// Classes, builders and deprecated re-exports with nothing of their own to render: shown on the docs page
// ABMEX/UI-v2/Contexts and utilities (parts-coverage.test.ts holds each to that page).
const NOT_PARTS: Record<string, string[]> = {
  Toast: ['ToastQueue'],
  TokenField: ['TokenFieldValue'],
  Collection: ['CollectionBuilder', 'Section'],
  Virtualizer: ['Layout', 'LayoutInfo', 'Point', 'Rect', 'Size'],
};

const isComponent = (value: unknown) => typeof value === 'function' || (typeof value === 'object' && value !== null && '$$typeof' in value);

const dotParts = (value: unknown) => (isComponent(value) ? Object.entries(value as object).filter(([key, member]) => /^[A-Z]/.test(key) && isComponent(member)) : []);

/**
 * Every subcomponent a folder's module exports: the dot parts of each exported component, and its exported
 * components besides the root. A named export that is a dot part itself (`CheckboxField`, which is
 * `Checkbox.Field` under RAC's name) is that part, counted once.
 */
function exportedParts(folder: string, entry: Module): string[] {
  const out: string[] = [];
  const aliased = new Set(Object.values(entry).flatMap((value) => dotParts(value).map(([, member]) => member)));
  for (const [name, value] of Object.entries(entry)) {
    if (!/^[A-Z]/.test(name) || name.endsWith('Context') || !isComponent(value) || NOT_PARTS[folder]?.includes(name)) continue;
    if (name !== folder && !aliased.has(value)) out.push(name);
    for (const [key] of dotParts(value)) out.push(`${name}.${key}`);
  }
  return out.sort();
}

interface StoryModuleInfo { title: string; component?: unknown }
/** What is wrong with a root's subcomponent stories, or [] (the shared check of every root, and of the negative cases). */
function partStoryProblems(title: string, entry: Module, expected: Record<string, string>, modules: StoryModuleInfo[], exported: string[]): string[] {
  const problems: string[] = [];
  const listed = Object.values(expected).sort();
  if (JSON.stringify(exported) !== JSON.stringify(listed)) problems.push(`exports ${exported.join(', ') || 'no parts'}; parts.json lists ${listed.join(', ') || 'none'}`);
  for (const module of modules) {
    if (module.title === title) continue;
    const label = module.title.startsWith(`${title}/`) ? module.title.slice(title.length + 1) : '';
    if (!/^[A-Z]\w*$/.test(label)) problems.push(`${module.title} is not one level under ${title}`);
    else if (!(label in expected)) problems.push(`${module.title} documents no listed part`);
  }
  for (const [label, path] of Object.entries(expected)) {
    const module = modules.find((m) => m.title === `${title}/${label}`);
    const part = path.split('.').reduce<unknown>((value, key) => (value as Module | undefined)?.[key], entry);
    if (!module) problems.push(`${path} has no story module titled ${title}/${label}`);
    else if (!part || module.component !== part) problems.push(`${title}/${label} documents a component other than ${path}`);
  }
  return problems;
}

describe('ui-v2 story index', () => {
  for (const [area, prefix] of Object.entries(AREAS)) {
    for (const folder of readdirSync(resolve(SRC, area))) {
      const manifestPath = resolve(SRC, area, folder, `${folder}.manifest.json`);
      // An element-less RAC re-export has no manifest (contract section 5; manifests.test.ts checks
      // the folder), but it has stories, and its exports are held to the same rules.
      const hasManifest = existsSync(manifestPath);
      const title = `${prefix}${folder}`;
      const modules = storyModules.filter((m) => m.area === area && m.folder === folder);
      it(`${folder} has stories under ${title}`, () => {
        const module = modules.find((m) => m.title === title);
        expect(module?.title).toBe(title);
        expect(stories.filter((s) => s.area === area && s.title === title).length).toBeGreaterThan(0);
        if (hasManifest) expect(JSON.parse(readFileSync(manifestPath, 'utf8')).stories).toEqual([title]);
      });
      it(`${folder}: every subcomponent has a story under ${title}/`, () => {
        const entry = entryOf(area, folder);
        expect(partStoryProblems(title, entry, PARTS[folder] ?? {}, modules, exportedParts(folder, entry))).toEqual([]);
      });
    }
  }

  it('parts.json names only roots that have stories', () => {
    const roots = new Set(storyModules.filter((m) => m.title === `${AREAS[m.area as keyof typeof AREAS]}${m.folder}`).map((m) => m.folder));
    expect(Object.keys(PARTS).filter((root) => !roots.has(root))).toEqual([]);
  });

  it('negative: the subcomponent check reports a missing, a misdirected and a mis-titled part story', () => {
    const Item = () => null;
    const Root = Object.assign(() => null, { Item });
    const entry = { Root };
    const expected = { RootItem: 'Root.Item' };
    const exported = exportedParts('Root', entry);
    expect(exported).toEqual(['Root.Item']);
    expect(partStoryProblems('X/Root', entry, expected, [{ title: 'X/Root' }], exported)).toEqual(['Root.Item has no story module titled X/Root/RootItem']);
    expect(partStoryProblems('X/Root', entry, expected, [{ title: 'X/Root/RootItem', component: Root }], exported)).toEqual(['X/Root/RootItem documents a component other than Root.Item']);
    expect(partStoryProblems('X/Root', entry, expected, [{ title: 'X/Root/RootItem', component: Item }, { title: 'X/Root/RootItem/Deep' }], exported)).toEqual(['X/Root/RootItem/Deep is not one level under X/Root']);
    expect(partStoryProblems('X/Root', entry, {}, [], exported)).toEqual(['exports Root.Item; parts.json lists none']);
    // A named export that is a dot part is that part; one that is not still needs its own story.
    expect(exportedParts('Root', { Root, RootItem: Item })).toEqual(['Root.Item']);
    expect(exportedParts('Root', { Root, Other: () => null })).toEqual(['Other', 'Root.Item']);
    // A context the folder re-exports from RAC is not a part.
    expect(exportedParts('Root', { Root, RootContext: createContext(null) })).toEqual(['Root.Item']);
  });
});

// Part docs: each shim in __tests__/parts (the export a part's story documents) names the identity
// class its part applies, as the `@default` of the `className` it redeclares (or in its description,
// for a part that takes no className), or says that the part renders no element (or, for a React Aria
// object re-exported unchanged, that there is no `abmex-*` identity class). The class named is checked
// against the DOM of the part's own stories.
const shimModules = import.meta.glob<Module>('./__tests__/parts/*.tsx', { eager: true });
const shimSources = import.meta.glob<string>('./__tests__/parts/*.tsx', { eager: true, query: '?raw', import: 'default' });

interface ShimDocs { identity: string | null; noElement: boolean }
/** Export name -> what its shim documents: the JSDoc above the export and the props it redeclares. */
function shimDocs(source: string): Record<string, ShimDocs> {
  const out: Record<string, ShimDocs> = {};
  const exports = [...source.matchAll(/^export const (\w+) = /gm)];
  exports.forEach((match, index) => {
    const description = source.slice(source.lastIndexOf('\n/**', match.index), match.index);
    const body = source.slice(match.index, exports[index + 1]?.index ?? source.length).split('\n/**')[0]!;
    const identity = /@default '(abmex-[\w-]+)'/.exec(body)?.[1] ?? /identity class `(abmex-[\w-]+)`/.exec(description)?.[1] ?? null;
    out[match[1]!] = { identity, noElement: /renders no element|there is no `abmex-\*` identity class/.test(description) };
  });
  return out;
}

/** Parts whose element is not in the DOM of a story that is only rendered (jsdom, no interaction), with the reason. */
const NOT_IN_STATIC_DOM: Record<string, string> = {
  'ABMEX/UI-v2/ComboBox/Popover': 'the popover is closed until the ComboBox opens',
  'ABMEX/UI-v2/ComboBox/ListBox': 'inside the closed popover',
  'ABMEX/UI-v2/Popover/OverlayArrow': 'inside a Popover that is closed until its trigger is pressed',
  'ABMEX/UI-v2/Tooltip/OverlayArrow': 'inside a Tooltip that is closed until its trigger is hovered or focused',
  'ABMEX/UI-v2/Sheet/SheetContent': 'inside a Sheet that is closed until its trigger is pressed',
  'ABMEX/UI-v2/Sheet/SheetOverlay': 'the overlay mounts only while the Sheet is open (verified in a browser, audit G3)',
  'ABMEX/UI-v2/Sheet/SheetBackdrop': 'inside a Sheet.Overlay that mounts only while the Sheet is open (verified in a browser, audit G3)',
  'ABMEX/UI-v2/Modal/ModalOverlay': 'the overlay mounts only while the Modal is open (verified in a browser, audit G3)',
  'ABMEX/UI-v2/ListBox/DropIndicator': 'RAC renders a drop indicator only during a drag',
  'ABMEX/UI-v2/GridList/DropIndicator': 'RAC renders a drop indicator only during a drag',
  'ABMEX/UI-v2/Table/DropIndicator': 'RAC renders a drop indicator only during a drag',
  'ABMEX/UI-v2/Tree/DropIndicator': 'RAC renders a drop indicator only during a drag',
  'ABMEX/UI-v2/Table/TableLoadMoreItem': 'RAC renders the loader row only while isLoading, and the story starts idle (see the story)',
};

/** What is wrong with a part's documented identity, given the classes its stories render, or null. */
function identityProblem(title: string, docs: ShimDocs | undefined, rendered: Set<string>, absent: Record<string, string>): string | null {
  if (!docs) return `${title}: its component is not a documented export of __tests__/parts`;
  if (!docs.identity) return docs.noElement ? null : `${title}: names no identity class and does not say it renders no element`;
  if (docs.noElement) return `${title}: says it renders no element and names ${docs.identity}`;
  const found = rendered.has(docs.identity);
  if (title in absent) return found ? `${title}: ${docs.identity} is rendered, so its NOT_IN_STATIC_DOM entry is stale` : null;
  return found ? null : `${title}: documents ${docs.identity}, which its stories do not render`;
}

describe('ui-v2 part docs: the identity class each part documents is the one it renders', () => {
  it('negative: a wrong class, a missing one, an unexplained one and a stale exception are reported', () => {
    const docs = shimDocs("/**\n * `Root.Item`: an item.\n */\nexport const RootItem = Root.Item as Part<P, {\n  /**\n   * @default 'abmex-Root-Item'\n   */\n  className?: string;\n}>;\n/** `Root.Trigger`: renders no element. */\nexport const RootTrigger = T as Part<P>;\n/** `Root.Bare`: a part. */\nexport const RootBare = B as Part<P>;\n/** `Root.Picker`: takes no className; its Select carries the identity class `abmex-Root-Picker`. */\nexport const RootPicker = K as Part<P>;\n");
    expect(docs).toEqual({
      RootItem: { identity: 'abmex-Root-Item', noElement: false },
      RootTrigger: { identity: null, noElement: true },
      RootBare: { identity: null, noElement: false },
      RootPicker: { identity: 'abmex-Root-Picker', noElement: false },
    });
    expect(identityProblem('X/Root/RootItem', docs.RootItem, new Set(['abmex-Root-Item']), {})).toBeNull();
    expect(identityProblem('X/Root/RootItem', docs.RootItem, new Set(['abmex-Root-Other']), {})).toBe('X/Root/RootItem: documents abmex-Root-Item, which its stories do not render');
    expect(identityProblem('X/Root/RootItem', docs.RootItem, new Set(), { 'X/Root/RootItem': 'closed' })).toBeNull();
    expect(identityProblem('X/Root/RootItem', docs.RootItem, new Set(['abmex-Root-Item']), { 'X/Root/RootItem': 'closed' })).toMatch(/stale/);
    expect(identityProblem('X/Root/RootTrigger', docs.RootTrigger, new Set(), {})).toBeNull();
    expect(identityProblem('X/Root/RootBare', docs.RootBare, new Set(), {})).toMatch(/names no identity class/);
    expect(identityProblem('X/Root/Gone', undefined, new Set(), {})).toMatch(/not a documented export/);
  });

  const documented = new Map<unknown, ShimDocs>();
  for (const [path, module] of Object.entries(shimModules)) {
    const docs = shimDocs(shimSources[path]!);
    for (const [name, value] of Object.entries(module)) if (docs[name]) documented.set(value, docs[name]);
  }
  // A part's story module is one level under its root's.
  const partModules = storyModules.filter((m) => m.area !== 'hooks' && m.title !== `${AREAS[m.area as keyof typeof AREAS]}${m.folder}`);
  it('every NOT_IN_STATIC_DOM entry names a part story', () => {
    expect(Object.keys(NOT_IN_STATIC_DOM).filter((title) => !partModules.some((m) => m.title === title))).toEqual([]);
  });
  for (const module of partModules) {
    it(`${module.title} documents the class it renders`, async () => {
      const rendered = new Set<string>();
      for (const story of stories.filter((s) => s.title === module.title)) {
        await act(async () => {
          render(<story.Component />);
        });
        for (const element of document.body.querySelectorAll('[class]')) for (const token of element.classList) rendered.add(token);
        cleanup();
      }
      expect(identityProblem(module.title, documented.get(module.component), rendered, NOT_IN_STATIC_DOM)).toBeNull();
    });
  }
});

// Hooks: one folder per hook (`hooks/<hookName>/index.ts` exporting `<hookName>`), one story
// module titled ABMEX/UI-v2/Hooks/<hookName>, and the hook reaches the package root through
// exactly one aggregate file (`hooks/<group>.ts`) that the root index re-exports.
const hookModules = import.meta.glob<Record<string, unknown>>('../hooks/*/index.ts', { eager: true });
const rootIndex = readFileSync(resolve(SRC, 'index.ts'), 'utf8');
const aggregates = readdirSync(resolve(SRC, 'hooks')).filter((file) => file.endsWith('.ts'));

/** Why a hook folder breaks the convention, or null. */
function hookProblem(folder: string, title: string | undefined, storyCount: number, exported: unknown, aggregateCount: number): string | null {
  if (!/^use[A-Z]\w*$/.test(folder)) return `folder ${folder} is not a hook name`;
  if (title !== `ABMEX/UI-v2/Hooks/${folder}`) return `story title ${title} is not ABMEX/UI-v2/Hooks/${folder}`;
  if (storyCount === 0) return 'no story';
  if (typeof exported !== 'function') return `the package root does not export ${folder}`;
  if (aggregateCount !== 1) return `${aggregateCount} aggregate files re-export ${folder}, not one`;
  return null;
}

describe('ui-v2 hooks: one folder each, a story under ABMEX/UI-v2/Hooks, exported from the root', () => {
  it('negative: a hook story outside the Hooks group, or a hook the root does not export, fails', () => {
    expect(hookProblem('useListData', 'ABMEX/UI-v2/useListData', 1, () => {}, 1)).toMatch(/story title/);
    expect(hookProblem('useListData', 'ABMEX/UI-v2/Hooks/useListData', 1, undefined, 1)).toMatch(/does not export/);
    expect(hookProblem('useListData', 'ABMEX/UI-v2/Hooks/useListData', 1, () => {}, 0)).toMatch(/aggregate/);
  });

  it('every aggregate hooks file is re-exported by the package root', () => {
    for (const file of aggregates) expect(rootIndex).toContain(`export * from './hooks/${file.replace(/\.ts$/, '')}';`);
  });

  for (const folder of readdirSync(resolve(SRC, 'hooks')).filter((entry) => !entry.endsWith('.ts') && !entry.startsWith('_'))) {
    it(`${folder} follows the hooks convention`, () => {
      const hook = hookModules[`../hooks/${folder}/index.ts`]?.[folder];
      const reexports = aggregates.filter((file) => readFileSync(resolve(SRC, 'hooks', file), 'utf8').includes(`from './${folder}';`)).length;
      const problem = hookProblem(
        folder,
        storyModules.find((m) => m.area === 'hooks' && m.folder === folder)?.title,
        stories.filter((s) => s.area === 'hooks' && s.folder === folder).length,
        rootExports[folder],
        reexports,
      );
      expect(problem).toBeNull();
      expect(rootExports[folder]).toBe(hook);
    });
  }
});

describe('CF-16: axe over every ui-v2 story, styled and unstyled', () => {
  it('negative: the scan reports an unnamed button (the check can fail)', async () => {
    render(<button type="button" />);
    const result = await axe.run(document.body, { runOnly: ['button-name'] });
    expect(result.violations.map((v) => v.id)).toEqual(['button-name']);
  });

  for (const story of stories) {
    for (const unstyled of [false, true]) {
      it(`${story.title} / ${story.name}${unstyled ? ' (unstyled)' : ''}`, async () => {
        await act(async () => {
          render(<story.Component {...(unstyled ? { unstyled: true } : {})} />);
        });
        const result = await axe.run(document.body, {
          rules: {
            'color-contrast': { enabled: false },
            region: { enabled: false },
            'landmark-one-main': { enabled: false },
            'page-has-heading-one': { enabled: false },
          },
        });
        expect(result.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`)).toEqual([]);
      });
    }
  }
});
