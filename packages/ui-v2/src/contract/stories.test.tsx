// @vitest-environment jsdom
// Story-level checks over every ui-v2 story:
// - story index: every component folder with a manifest has a story module titled
//   ABMEX/UI-v2/<Name> with at least one story, and its manifest lists that title;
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
const NOT_PARTS: Record<string, string[]> = { Toast: ['ToastQueue'], TokenField: ['TokenFieldValue'] };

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
      if (!existsSync(manifestPath)) continue;
      const title = `${prefix}${folder}`;
      const modules = storyModules.filter((m) => m.area === area && m.folder === folder);
      it(`${folder} has stories under ${title}`, () => {
        const module = modules.find((m) => m.title === title);
        expect(module?.title).toBe(title);
        expect(stories.filter((s) => s.area === area && s.title === title).length).toBeGreaterThan(0);
        expect(JSON.parse(readFileSync(manifestPath, 'utf8')).stories).toEqual([title]);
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
