// Evidence check for docs/verification/parts.md: every capitalised value that the installed
// react-aria-components exports (components, classes and constants; contexts and hooks are held by
// exports-coverage.test.ts and the hooks matrices) is in the ABMEX/UI-v2 sidebar under its own RAC
// name, as a root (ABMEX/UI-v2/<Name>) or nested under the root it is a part of
// (ABMEX/UI-v2/<Root>/<Name>), or is recorded in __tests__/parts/rac-declined.json as `open:`
// (exported, story still owed) or `declined:` (not exported, with its rule). The export list is read
// from the package at test time, so a RAC upgrade that adds a value fails here until it has a story or a reason.
import { readdirSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import * as RAC from 'react-aria-components';
import { describe, expect, it } from 'vitest';
import * as UI from '../index';
import declinedJson from './__tests__/parts/rac-declined.json';

const SRC = resolve(process.cwd(), 'packages/ui-v2/src');
const DECLINED = Object.fromEntries(Object.entries(declinedJson).filter(([key]) => !key.startsWith('$'))) as Record<string, string>;

/** Every capitalised value export of RAC that is not a context: components, classes and constants. */
const racExports = Object.keys(RAC).filter((name) => /^[A-Z]/.test(name) && !name.endsWith('Context'));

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

/** What is wrong with the coverage of `exports`, or []. */
function coverageProblems(exports: string[], paths: string[], declined: Record<string, string>): string[] {
  const problems: string[] = [];
  for (const name of exports) {
    const covered = storiesOf(name, paths).length > 0;
    if (!covered && !declined[name]?.trim()) problems.push(`${name} has no story and no recorded reason`);
    if (covered && name in declined) problems.push(`${name} is declined but has a story`);
  }
  for (const name of Object.keys(declined)) if (!exports.includes(name)) problems.push(`${name} is declined but is not a react-aria-components export`);
  return problems;
}

/** What is untrue in the recorded reasons, given what ui-v2 exports, or []. */
function reasonProblems(declined: Record<string, string>, ui: Record<string, unknown>): string[] {
  const problems: string[] = [];
  for (const [name, reason] of Object.entries(declined)) {
    if (reason.startsWith('open: ')) { if (!(name in ui)) problems.push(`${name} is open (story owed) but ui-v2 does not export it`); }
    else if (reason.startsWith('declined: ')) { if (name in ui) problems.push(`${name} is declined as not exported but ui-v2 exports it`); }
    else problems.push(`${name}: the reason starts with neither "open: " nor "declined: "`);
  }
  return problems;
}

describe('RAC parts coverage (docs/verification/parts.md)', () => {
  it('reads the component exports from the installed react-aria-components', () => {
    expect(racExports.length).toBeGreaterThan(150);
    // Values that are not components are scanned too (independent audit D1).
    for (const name of ['DEFAULT_SLOT', 'DIRECTORY_DRAG_TYPE', 'DefaultCollectionRenderer']) expect(racExports).toContain(name);
    for (const name of ['ListBoxItem', 'SelectValue', 'CalendarCell', 'TabPanel', 'OverlayArrow']) expect(racExports).toContain(name);
    expect(storyPaths).toContain('ListBox/ListBoxItem');
  });

  it('every RAC component export has a root or child story, or a recorded reason', () => {
    expect(coverageProblems(racExports, storyPaths, DECLINED)).toEqual([]);
  });

  it('every recorded reason is true: open means exported, declined means not exported', () => {
    expect(reasonProblems(DECLINED, UI)).toEqual([]);
  });

  it('negative: an open entry that is not exported, a declined one that is and an unmarked reason are reported', () => {
    expect(reasonProblems({ A: 'open: x' }, {})).toEqual(['A is open (story owed) but ui-v2 does not export it']);
    expect(reasonProblems({ A: 'declined: x' }, { A: 1 })).toEqual(['A is declined as not exported but ui-v2 exports it']);
    expect(reasonProblems({ A: 'Not a component.' }, {})).toEqual(['A: the reason starts with neither "open: " nor "declined: "']);
    expect(reasonProblems({ GridLayout: 'declined: x' }, UI)).toEqual(['GridLayout is declined as not exported but ui-v2 exports it']);
  });

  it('negative: an uncovered export, a stale reason and a reason for a covered export are reported', () => {
    expect(coverageProblems(['ListBoxItem', 'BrandNewPart'], ['ListBox/ListBoxItem'], {})).toEqual(['BrandNewPart has no story and no recorded reason']);
    expect(coverageProblems(['ListBoxItem'], [], { ListBoxItem: ' ' })).toEqual(['ListBoxItem has no story and no recorded reason']);
    expect(coverageProblems(['ListBoxItem'], ['ListBox/ListBoxItem'], { ListBoxItem: 'reason' })).toEqual(['ListBoxItem is declined but has a story']);
    expect(coverageProblems(['ListBoxItem'], ['ListBox/ListBoxItem'], { Gone: 'reason' })).toEqual(['Gone is declined but is not a react-aria-components export']);
    // Without its reason, a real uncovered export fails the real check.
    const { ModalOverlay: _dropped, ...rest } = DECLINED;
    expect(coverageProblems(racExports, storyPaths, rest)).toEqual(['ModalOverlay has no story and no recorded reason']);
  });
});
