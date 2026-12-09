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
