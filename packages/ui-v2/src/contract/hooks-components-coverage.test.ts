// Coverage of React Aria's component hooks (each builds one ARIA pattern), derived
// at test time from the installed packages, never from a copied list:
// - every `use*` function react-aria exports is read from its .d.ts export map,
//   with the source directory it comes from (`../src/<dir>/`);
// - a directory is a component directory when its name, or the name of one of
//   its hooks without `use`, is a react-aria-components export (UNSTABLE_
//   prefix dropped). Every hook in a component directory is in scope, except the
//   declined directories and hooks below, which belong to the behaviour and
//   utility hooks (other stories under ABMEX/UI-v2/Hooks, other coverage).
// Covered means: src/hooks/<hook>/index.ts re-exports React Aria's own function
// under its own name (OD-4), the package entry exports it, and a story module
// titled ABMEX/UI-v2/Hooks/<hook> has a story and links the React Aria docs.
// Matrix: docs/verification/hooks-components.md.
import { readdirSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join, resolve } from 'node:path';
import * as RA from 'react-aria';
import * as RAC from 'react-aria-components';
import { describe, expect, it } from 'vitest';
import * as entry from '../index';
import { stories, storyModules } from './__tests__/stories';

/** Out of scope, with the reason. Keyed by directory, or `<dir>/<hook>` for one hook. */
const DECLINED: Record<string, string> = {
  dnd: 'drag and drop behaviour hooks (hooks-rac and hooks-behavior scope)',
  interactions: 'interaction behaviour hooks (hooks-behavior scope)',
  label: 'field labelling behaviour hooks (hooks-behavior scope)',
  'visually-hidden': 'utility hook (hooks-behavior scope)',
  'overlays/useModal': 'overlay behaviour (hooks-behavior scope)',
  'overlays/useModalOverlay': 'overlay behaviour (hooks-behavior scope)',
  'overlays/useModalProvider': 'overlay behaviour (hooks-behavior scope)',
  'overlays/useOverlay': 'overlay behaviour (hooks-behavior scope)',
  'overlays/useOverlayPosition': 'overlay behaviour (hooks-behavior scope)',
  'overlays/useOverlayTrigger': 'overlay behaviour (hooks-behavior scope)',
  'overlays/usePreventScroll': 'overlay behaviour (hooks-behavior scope)',
  'overlays/useUNSAFE_PortalContext': 'internal portal context, UNSAFE',
};

export interface HookItem {
  hook: string;
  dir: string;
  /** The .d.ts export map file it was read from. */
  file: string;
}

/** Every `use*` export of react-aria with its source directory. */
export function reactAriaHooks(): HookItem[] {
  const require = createRequire(resolve(process.cwd(), 'packages/ui-v2/package.json'));
  const exportsDir = join(dirname(require.resolve('react-aria/package.json')), 'dist/types/exports');
  const found = new Map<string, HookItem>();
  for (const file of readdirSync(exportsDir).filter((f) => f.endsWith('.d.ts'))) {
    for (const m of readFileSync(join(exportsDir, file), 'utf8').matchAll(/export \{([^}]*)\} from '\.\.\/src\/([\w-]+)\//g)) {
      for (const name of m[1]!.split(',').map((s) => s.trim()).filter((s) => /^use[A-Z]/.test(s))) {
        if (!found.has(name)) found.set(name, { hook: name, dir: m[2]!, file: `react-aria/dist/types/exports/${file}` });
      }
    }
  }
  return [...found.values()];
}

/** The component hooks: hooks in component directories, minus the declined ones. */
export function componentHooks(all: HookItem[], racNames: string[]) {
  const rac = new Set(racNames.filter((k) => /^(UNSTABLE_)?[A-Z]/.test(k) && !k.endsWith('Context')).map((k) => k.replace(/^UNSTABLE_/, '').toLowerCase()));
  const dirs = new Set(all.filter((h) => rac.has(h.dir.replace(/-/g, '')) || rac.has(h.hook.slice(3).toLowerCase())).map((h) => h.dir));
  const inDirs = all.filter((h) => dirs.has(h.dir));
  const declined = inDirs.filter((h) => DECLINED[h.dir] ?? DECLINED[`${h.dir}/${h.hook}`]);
  return { scope: inDirs.filter((h) => !declined.includes(h)), declined };
}

interface Module { area: string; folder: string; title: string; module: Record<string, unknown> }

/** Why a hook is not covered, or null. */
export function coverageProblem(hook: string, hookFolders: string[], aggregate: Record<string, unknown>, modules: Module[], storyCount: (hook: string) => number): string | null {
  if (!hookFolders.includes(hook)) return 'no src/hooks folder';
  if (typeof (RA as Record<string, unknown>)[hook] !== 'function') return 'not a react-aria export';
  if (aggregate[hook] !== (RA as Record<string, unknown>)[hook]) return 'not re-exported from the package entry as React Aria\'s own function';
  const module = modules.find((m) => m.area === 'hooks' && m.folder === hook);
  if (module?.title !== `ABMEX/UI-v2/Hooks/${hook}`) return `story title ${module?.title ?? '(none)'}`;
  if (storyCount(hook) === 0) return 'no story';
  const meta = Object.values(module.module).find((s) => (s as { meta?: unknown })?.meta) as { meta: { input: { parameters?: { docs?: { description?: { component?: string } } } } } } | undefined;
  const text = meta?.meta.input.parameters?.docs?.description?.component ?? '';
  if (!/https:\/\/react-aria\.adobe\.com\//.test(text)) return 'docs description does not link react-aria.adobe.com';
  return null;
}

const hookFolders = readdirSync(resolve(process.cwd(), 'packages/ui-v2/src/hooks'), { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name);
const count = (hook: string) => stories.filter((s) => s.area === 'hooks' && s.folder === hook).length;

describe('React Aria component hooks: coverage derived from the installed packages', () => {
  const all = reactAriaHooks();
  const { scope, declined } = componentHooks(all, Object.keys(RAC));

  it('the derivation finds the packages (sanity)', () => {
    expect(all.length).toBeGreaterThan(100);
    expect(scope.map((h) => h.hook)).toContain('useButton');
    expect(scope.map((h) => h.hook)).not.toContain('usePress');
  });

  it('negative: a hook with no folder, or a folder that re-exports something else, is caught', () => {
    expect(coverageProblem('useNotAHook', hookFolders, entry, storyModules, count)).toBe('no src/hooks folder');
    expect(coverageProblem('useButton', hookFolders, { useButton: () => null }, storyModules, count)).toMatch(/not re-exported/);
    expect(componentHooks([{ hook: 'useWidget', dir: 'widget', file: '' }], ['Widget']).scope.map((h) => h.hook)).toEqual(['useWidget']);
  });

  it(`every component hook is covered (${'derived'} scope)`, () => {
    const problems = scope.map((h) => [h.hook, coverageProblem(h.hook, hookFolders, entry, storyModules, count)]).filter(([, p]) => p);
    expect(problems).toEqual([]);
    expect(declined.every((h) => DECLINED[h.dir] ?? DECLINED[`${h.dir}/${h.hook}`])).toBe(true);
  });
});
