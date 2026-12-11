// @vitest-environment jsdom
// Story-level checks over every ui-v2 story:
// - story index: every component folder with a manifest has a story module titled
//   ABMEX/UI-v2/<Name> with at least one story, and its manifest lists that title;
//   every hook folder has a story module titled ABMEX/UI-v2/Hooks/<hookName>;
// - CF-16 floor: axe finds no violation in any story, styled and unstyled.
//   Color contrast is not computed in jsdom; it is a build gate of the token
//   generator for both modes of every family (TOKENS.md, section 3).
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import axe from 'axe-core';
import { act, cleanup, render } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import './__tests__/anatomy';
import * as root from '../index';
import { storyModules, stories } from './__tests__/stories';

const rootExports: Record<string, unknown> = root;

afterEach(cleanup);

const SRC = resolve(process.cwd(), 'packages/ui-v2/src');
// Alpha components (src/experimental) are titled under Experimental, matching their entry path.
const AREAS = { components: 'ABMEX/UI-v2/', experimental: 'ABMEX/UI-v2/Experimental/' } as const;

describe('ui-v2 story index', () => {
  for (const [area, prefix] of Object.entries(AREAS)) {
    for (const folder of readdirSync(resolve(SRC, area))) {
      const manifestPath = resolve(SRC, area, folder, `${folder}.manifest.json`);
      if (!existsSync(manifestPath)) continue;
      const title = `${prefix}${folder}`;
      it(`${folder} has stories under ${title}`, () => {
        const module = storyModules.find((m) => m.area === area && m.folder === folder);
        expect(module?.title).toBe(title);
        expect(stories.filter((s) => s.area === area && s.folder === folder).length).toBeGreaterThan(0);
        expect(JSON.parse(readFileSync(manifestPath, 'utf8')).stories).toEqual([title]);
      });
    }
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
