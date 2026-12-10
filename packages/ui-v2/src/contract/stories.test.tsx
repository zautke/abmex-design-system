// @vitest-environment jsdom
// Story-level checks over every ui-v2 story:
// - story index: every component folder with a manifest has a story module titled
//   ABMEX/UI-v2/<Name> with at least one story, and its manifest lists that title;
// - CF-16 floor: axe finds no violation in any story, styled and unstyled.
//   Color contrast is not computed in jsdom; it is a build gate of the token
//   generator for both modes of every family (TOKENS.md, section 3).
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import axe from 'axe-core';
import { act, cleanup, render } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import './__tests__/anatomy';
import { storyModules, stories } from './__tests__/stories';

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

// Hooks (src/hooks/<hookName>) carry no manifest: every hook folder has a story
// module titled ABMEX/UI-v2/Hooks/<hookName> with at least one story.
function hookIndexProblems(folders: string[], modules: { area: string; folder: string; title: string }[], count: (folder: string) => number) {
  return folders.flatMap((folder) => {
    const title = modules.find((m) => m.area === 'hooks' && m.folder === folder)?.title;
    if (title !== `ABMEX/UI-v2/Hooks/${folder}`) return [`${folder}: story title ${title ?? '(none)'}`];
    return count(folder) > 0 ? [] : [`${folder}: no story`];
  });
}

describe('ui-v2 hook story index', () => {
  const hookFolders = existsSync(resolve(SRC, 'hooks'))
    ? readdirSync(resolve(SRC, 'hooks'), { withFileTypes: true }).filter((d) => d.isDirectory() && !d.name.startsWith('_')).map((d) => d.name)
    : [];
  it('negative: a hook story titled outside ABMEX/UI-v2/Hooks, or a hook without a story, is caught', () => {
    expect(hookIndexProblems(['useThing', 'useOther'], [{ area: 'hooks', folder: 'useThing', title: 'ABMEX/UI-v2/useThing' }], () => 1)).toEqual([
      'useThing: story title ABMEX/UI-v2/useThing',
      'useOther: story title (none)',
    ]);
  });
  it('every hook folder has stories under ABMEX/UI-v2/Hooks/<hookName>', () => {
    expect(hookIndexProblems(hookFolders, storyModules, (folder) => stories.filter((s) => s.area === 'hooks' && s.folder === folder).length)).toEqual([]);
  });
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
