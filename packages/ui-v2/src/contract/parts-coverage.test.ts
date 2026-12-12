// Evidence check for docs/verification/parts.md: every component that the installed
// react-aria-components exports is in the ABMEX/UI-v2 sidebar under its own RAC name,
// as a root (ABMEX/UI-v2/<Name>) or nested under the root it is a part of
// (ABMEX/UI-v2/<Root>/<Name>), or is declined with its governing rule in
// __tests__/parts/rac-declined.json. The export list is read from the package at
// test time, so a RAC upgrade that adds a part fails here until it has a story or a reason.
// Owner ruling 2026-12-12: everything ui-v2 exports is visible in Storybook, so "declined"
// is only for what ui-v2 does not export: a declined name that the package root exports
// fails. A class or provider with nothing to render is visible on the docs page
// ABMEX/UI-v2/Contexts and utilities, which counts for an exported name it lists.
import { readdirSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import * as RAC from 'react-aria-components';
import { describe, expect, it } from 'vitest';
import * as root from '../index';
import declinedJson from './__tests__/parts/rac-declined.json';

const SRC = resolve(process.cwd(), 'packages/ui-v2/src');
const DECLINED = Object.fromEntries(Object.entries(declinedJson).filter(([key]) => !key.startsWith('$'))) as Record<string, string>;

const isComponent = (value: unknown) => typeof value === 'function' || (typeof value === 'object' && value !== null && '$$typeof' in value);
/** Every capitalised component (or class) export of RAC; contexts are not components. */
const racExports = Object.entries(RAC).filter(([name, value]) => /^[A-Z]/.test(name) && !name.endsWith('Context') && isComponent(value)).map(([name]) => name);

/** Sidebar paths under ABMEX/UI-v2 (`Root` or `Root/Part`), read from each story module's title. */
const storyPaths = (['components', 'experimental'] as const).flatMap((area) =>
  readdirSync(resolve(SRC, area)).flatMap((folder) =>
    readdirSync(resolve(SRC, area, folder)).filter((file) => file.endsWith('.stories.tsx')).flatMap((file) => {
      const title = /title: '(ABMEX\/UI-v2\/[^']+)'/.exec(readFileSync(resolve(SRC, area, folder, file), 'utf8'))?.[1];
      return title ? [title.replace(/^ABMEX\/UI-v2\/(Experimental\/)?/, '')] : [];
    }),
  ),
);

/** Sidebar paths that document a RAC export: named for it, without RAC's UNSTABLE_ prefix. */
const storiesOf = (name: string, paths: string[]) => paths.filter((path) => path.split('/').at(-1) === name.replace(/^UNSTABLE_/, ''));

/** Names the docs page ABMEX/UI-v2/Contexts and utilities lists: the head of each item of its Utilities list. */
const UTILITIES_PAGE = resolve(process.cwd(), 'apps/storybook/src/docs/ContextsAndUtilities.mdx');
const utilitiesListed = (page: string) =>
  (page.split('\n## Utilities\n')[1] ?? '').split('\n').filter((line) => line.startsWith('- `')).flatMap((line) => [...line.slice(0, line.indexOf(': ')).matchAll(/`(\w+)`/g)].map((match) => match[1]!));
const documented = utilitiesListed(readFileSync(UTILITIES_PAGE, 'utf8'));

/**
 * What is wrong with the coverage of `exports`, or []. `exported` are the names the ui-v2 package
 * root exports; `listed` the names on the Contexts and utilities page.
 */
function coverageProblems(exports: string[], paths: string[], declined: Record<string, string>, exported: Iterable<string> = [], listed: Iterable<string> = []): string[] {
  const problems: string[] = [];
  const inRoot = new Set(exported);
  const onPage = new Set(listed);
  for (const name of exports) {
    const hasStory = storiesOf(name, paths).length > 0;
    const covered = hasStory || (inRoot.has(name) && onPage.has(name));
    if (!covered && !declined[name]?.trim()) problems.push(`${name} has no story and no recorded reason`);
    if (hasStory && name in declined) problems.push(`${name} is declined but has a story`);
    else if (inRoot.has(name) && name in declined) problems.push(`${name} is declined but ui-v2 exports it`);
  }
  for (const name of Object.keys(declined)) if (!exports.includes(name)) problems.push(`${name} is declined but is not a react-aria-components export`);
  return problems;
}

describe('RAC parts coverage (docs/verification/parts.md)', () => {
  it('reads the component exports from the installed react-aria-components', () => {
    expect(racExports.length).toBeGreaterThan(150);
    for (const name of ['ListBoxItem', 'SelectValue', 'CalendarCell', 'TabPanel', 'OverlayArrow']) expect(racExports).toContain(name);
    expect(storyPaths).toContain('ListBox/ListBoxItem');
  });

  it('every RAC component export has a root or child story, or a recorded reason', () => {
    expect(coverageProblems(racExports, storyPaths, DECLINED, Object.keys(root), documented)).toEqual([]);
  });

  it('negative: an uncovered export, a stale reason and a reason for a covered export are reported', () => {
    expect(coverageProblems(['ListBoxItem', 'BrandNewPart'], ['ListBox/ListBoxItem'], {})).toEqual(['BrandNewPart has no story and no recorded reason']);
    expect(coverageProblems(['ListBoxItem'], [], { ListBoxItem: ' ' })).toEqual(['ListBoxItem has no story and no recorded reason']);
    expect(coverageProblems(['ListBoxItem'], ['ListBox/ListBoxItem'], { ListBoxItem: 'reason' })).toEqual(['ListBoxItem is declined but has a story']);
    expect(coverageProblems(['ListBoxItem'], ['ListBox/ListBoxItem'], { Gone: 'reason' })).toEqual(['Gone is declined but is not a react-aria-components export']);
    // An export of ui-v2 cannot be declined; without a story it must be on the Contexts and utilities page.
    expect(coverageProblems(['Size'], [], { Size: 'reason' }, ['Size'])).toEqual(['Size is declined but ui-v2 exports it']);
    expect(coverageProblems(['Size'], [], {}, ['Size'])).toEqual(['Size has no story and no recorded reason']);
    expect(coverageProblems(['Size'], [], {}, ['Size'], ['Size'])).toEqual([]);
    expect(coverageProblems(['Size'], [], {}, [], ['Size'])).toEqual(['Size has no story and no recorded reason']);
    // Only the heads of the page's Utilities list count, not a name its prose mentions.
    expect(utilitiesListed('`Button` text\n## Utilities\n\n- `Layout`, `Size`: geometry for a `Virtualizer` layout.\n- `Provider`: several contexts.\n')).toEqual(['Layout', 'Size', 'Provider']);
    expect(documented).toEqual(expect.arrayContaining(['Provider', 'DEFAULT_SLOT', 'RouterProvider', 'TokenFieldValue', 'Size']));
    // The 15 exports the 2026-12-12 audit found declined yet exported (G2, D2) now have stories.
    for (const name of ['Autocomplete', 'Collection', 'ColorPicker', 'FileTrigger', 'Focusable', 'I18nProvider', 'Pressable', 'SharedElementTransition', 'SharedElement', 'Virtualizer', 'VisuallyHidden', 'GridLayout', 'ListLayout', 'TableLayout', 'WaterfallLayout']) {
      expect(storiesOf(name, storyPaths), name).toHaveLength(1);
      expect(DECLINED, name).not.toHaveProperty(name);
    }
    // Without its reason, a real uncovered export fails the real check.
    const { ModalOverlay: _dropped, ...rest } = DECLINED;
    expect(coverageProblems(racExports, storyPaths, rest)).toEqual(['ModalOverlay has no story and no recorded reason']);
  });
});
