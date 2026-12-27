// @vitest-environment jsdom
// Coverage of React Aria's behaviour and utility hooks (docs/verification/hooks-behavior.md).
// The hook list is derived at test time from the installed react-aria: every `use*`
// export whose source module lives in a behaviour directory (interactions, focus, i18n,
// dnd, overlays, ...), not a component directory. Each must be re-exported unchanged by
// @abmex/ui-v2, have its folder under src/hooks, and a story titled
// ABMEX/UI-v2/Hooks/<hookName> that links React Aria's docs.
import { existsSync, readFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, resolve } from 'node:path';
import * as ReactAria from 'react-aria';
import { describe, expect, it } from 'vitest';
import * as UI from '../index';

const SRC = resolve(process.cwd(), 'packages/ui-v2/src');
const BEHAVIOUR_DIRS = ['dnd', 'focus', 'i18n', 'interactions', 'label', 'landmark', 'overlays', 'ssr', 'utils', 'visually-hidden'];
// Hooks in those directories that the owner's plan (2026-12-10) gives to another area:
// useDrag/useDrop/useFilter/useLocale to the React Aria Components hooks, usePopover to Popover's.
const OWNED_ELSEWHERE = ['useDrag', 'useDrop', 'useFilter', 'useLocale', 'usePopover'];

/** Every react-aria `use*` export with the source directory its types come from. */
function hookDirectories(): Map<string, string> {
  const root = dirname(createRequire(resolve(SRC, '..', 'package.json')).resolve('react-aria/package.json'));
  const types = readFileSync(resolve(root, 'dist/types/exports/index.d.ts'), 'utf8');
  const map = new Map<string, string>();
  for (const [, names, dir] of types.matchAll(/export \{([^}]*)\} from '\.\.\/src\/([^/']+)\//g)) {
    for (const raw of names!.split(',')) {
      const name = raw.trim().replace(/^type\s+/, '');
      if (/^use[A-Z]/.test(name)) map.set(name, dir!);
    }
  }
  return map;
}

/** Why each hook is not covered (empty when all are). */
function uncovered(hooks: string[], exports: Record<string, unknown>, storySource: (hook: string) => string | null): string[] {
  const problems: string[] = [];
  for (const hook of hooks) {
    if (exports[hook] === undefined || exports[hook] !== (ReactAria as Record<string, unknown>)[hook]) problems.push(`${hook}: not re-exported unchanged by @abmex/ui-v2`);
    const story = storySource(hook);
    if (story === null) problems.push(`${hook}: no hooks/${hook}/${hook}.stories.tsx`);
    else {
      if (!story.includes(`title: 'ABMEX/UI-v2/Hooks/${hook}'`)) problems.push(`${hook}: story not titled ABMEX/UI-v2/Hooks/${hook}`);
      if (!story.includes('https://react-aria.adobe.com/')) problems.push(`${hook}: story does not link React Aria's docs`);
    }
  }
  return problems;
}

const readStory = (hook: string) => {
  const path = resolve(SRC, 'hooks', hook, `${hook}.stories.tsx`);
  return existsSync(resolve(SRC, 'hooks', hook, 'index.ts')) && existsSync(path) ? readFileSync(path, 'utf8') : null;
};

const directories = hookDirectories();
const scope = [...directories].filter(([hook, dir]) => BEHAVIOUR_DIRS.includes(dir) && !OWNED_ELSEWHERE.includes(hook)).map(([hook]) => hook);

describe('React Aria behaviour hooks: coverage derived from the installed react-aria', () => {
  it('derives a non-empty scope, and every hook owned elsewhere is a real hook in a behaviour directory', () => {
    expect(scope.length).toBeGreaterThan(0);
    for (const hook of OWNED_ELSEWHERE) expect([hook, BEHAVIOUR_DIRS.includes(directories.get(hook) ?? '')]).toEqual([hook, true]);
  });

  it('every hook in scope is re-exported, has a folder and a titled story linking the docs', () => {
    expect(uncovered(scope, UI as Record<string, unknown>, readStory)).toEqual([]);
  });

  it('negative: a hook missing from the exports, or with a wrongly titled story, is reported', () => {
    const exports = { ...(UI as Record<string, unknown>), usePress: undefined };
    const story = (hook: string) => (hook === 'useHover' ? "title: 'ABMEX/UI-v2/useHover' https://react-aria.adobe.com/useHover" : readStory(hook));
    expect(uncovered(['usePress', 'useHover'], exports, story)).toEqual([
      'usePress: not re-exported unchanged by @abmex/ui-v2',
      'useHover: story not titled ABMEX/UI-v2/Hooks/useHover',
    ]);
  });
});
