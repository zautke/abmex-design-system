// One-to-one export check (owner ruling OD-4; docs/verification/independent-audit.md G1, G4 to G7).
// At test time it lists every value export of the installed react-aria-components and react-aria.
// Each name must be exported by @abmex/ui-v2 as the identical object, or be recorded in
// __tests__/exports/exports-map.json as a wrapper (same name, ABMEX component over the RAC one) or
// as dot parts (verified to exist), or be declined there with the rule that keeps it out.
// A new upstream export fails here until it is exported or declined; a stale record fails too.
import * as RA from 'react-aria';
import * as RAC from 'react-aria-components';
import { describe, expect, it } from 'vitest';
import * as UI from '../index';
import mapJson from './__tests__/exports/exports-map.json';

type Exports = Record<string, unknown>;
interface ExportsMap {
  /** RAC names ui-v2 exports under the same name as its own component wrapping the RAC one. */
  wrappers: string[];
  /** RAC names ui-v2 offers as dot parts of a root (`Root.Part`), instead of or besides the name. */
  parts: Record<string, string[]>;
  /** RAC names that cannot exist in ui-v2, each with its governing rule. */
  declined: Record<string, string>;
  /** react-aria names whose RAC export of the same name is a different object: ui-v2 exports RAC's. */
  reactAriaClashes: Record<string, string>;
}
const MAP = mapJson as unknown as ExportsMap;

const partOf = (ui: Exports, path: string) => {
  const [root = '', member = ''] = path.split('.');
  return (ui[root] as Exports | undefined)?.[member];
};

/** What keeps `ui` from mirroring react-aria-components (`rac`) one-to-one, or []. */
function racProblems(rac: Exports, ui: Exports, map: ExportsMap): string[] {
  const problems: string[] = [];
  for (const name of Object.keys(rac)) {
    for (const path of map.parts[name] ?? []) if (partOf(ui, path) == null) problems.push(`${name}: part ${path} does not exist`);
    if (map.parts[name]?.length && !map.parts[name].some((path) => partOf(ui, path) === ui[name])) problems.push(`${name} is not exported as one of its recorded parts`);
    if (name in map.declined) {
      if (!map.declined[name]?.trim()) problems.push(`${name} is declined without a rule`);
      if (name in ui || name in map.parts) problems.push(`${name} is declined but ui-v2 has it`);
    } else if (name in map.parts) {
      // settled above: the name is one of its recorded parts
    } else if (name in ui) {
      const same = ui[name] === rac[name];
      const wrapper = map.wrappers.includes(name);
      if (same && wrapper) problems.push(`${name} is recorded as a wrapper but is the RAC object`);
      if (!same && !wrapper) problems.push(`${name} is not the RAC object and not a recorded wrapper`);
    } else if (map.wrappers.includes(name)) problems.push(`${name} is recorded as a wrapper but is not exported`);
    else if (!map.parts[name]?.length) problems.push(`${name} is not exported`);
  }
  for (const name of [...map.wrappers, ...Object.keys(map.parts), ...Object.keys(map.declined)]) if (!(name in rac)) problems.push(`${name} is recorded but is not a react-aria-components export`);
  return problems;
}

/** What keeps `ui` from carrying every react-aria (`ra`) value export, or []. Names RAC also exports are RAC's to settle. */
function reactAriaProblems(ra: Exports, rac: Exports, ui: Exports, clashes: Record<string, string>): string[] {
  const problems: string[] = [];
  for (const name of Object.keys(ra)) {
    const clash = name in rac && rac[name] !== ra[name];
    if (name in clashes && !clash) problems.push(`${name} is recorded as a clash but react-aria-components has no different ${name}`);
    else if (clash && !clashes[name]?.trim()) problems.push(`${name} differs between react-aria and react-aria-components and the clash is not recorded`);
    else if (!(name in rac) && ui[name] !== ra[name]) problems.push(name in ui ? `${name} is not the react-aria object` : `${name} is not exported`);
  }
  for (const name of Object.keys(clashes)) if (!(name in ra)) problems.push(`${name} is recorded as a clash but is not a react-aria export`);
  return problems;
}

describe('one-to-one exports (react-aria-components, react-aria)', () => {
  it('reads the export lists from the installed packages', () => {
    expect(Object.keys(RAC).length).toBeGreaterThan(300);
    expect(Object.keys(RA).length).toBeGreaterThan(150);
    for (const name of ['ButtonContext', 'RouterProvider', 'composeRenderProps', 'GridLayout', 'UNSTABLE_Toast']) expect(Object.keys(RAC)).toContain(name);
    for (const name of ['FocusScope', 'mergeProps', 'useButton']) expect(Object.keys(RA)).toContain(name);
  });

  it('every react-aria-components value export is in ui-v2: identical, a recorded wrapper or part, or declined with a rule', () => {
    expect(racProblems(RAC, UI, MAP)).toEqual([]);
  });

  it('every react-aria value export is in ui-v2, identical, unless react-aria-components owns the name', () => {
    expect(reactAriaProblems(RA, RAC, UI, MAP.reactAriaClashes)).toEqual([]);
  });

  it('the declined list stays small', () => {
    expect(Object.keys(MAP.declined).length).toBeLessThanOrEqual(5);
  });

  it('negative: a missing export, an unrecorded wrapper, a missing part and stale records are reported', () => {
    const A = () => null;
    const B = () => null;
    const none: ExportsMap = { wrappers: [], parts: {}, declined: {}, reactAriaClashes: {} };
    expect(racProblems({ A }, {}, none)).toEqual(['A is not exported']);
    expect(racProblems({ A }, { A: B }, none)).toEqual(['A is not the RAC object and not a recorded wrapper']);
    expect(racProblems({ A }, { A }, { ...none, wrappers: ['A'] })).toEqual(['A is recorded as a wrapper but is the RAC object']);
    expect(racProblems({ A }, { Root: {} }, { ...none, parts: { A: ['Root.Item'] } })).toEqual(['A: part Root.Item does not exist']);
    expect(racProblems({ A }, { A }, { ...none, declined: { A: 'rule' } })).toEqual(['A is declined but ui-v2 has it']);
    expect(racProblems({ A }, {}, { ...none, declined: { A: ' ' } })).toEqual(['A is declined without a rule']);
    expect(racProblems({}, {}, { ...none, wrappers: ['Gone'] })).toEqual(['Gone is recorded but is not a react-aria-components export']);
    expect(reactAriaProblems({ A }, {}, {}, {})).toEqual(['A is not exported']);
    expect(reactAriaProblems({ A }, {}, { A: B }, {})).toEqual(['A is not the react-aria object']);
    expect(reactAriaProblems({ A }, { A: B }, { A: B }, {})).toEqual(['A differs between react-aria and react-aria-components and the clash is not recorded']);
    expect(reactAriaProblems({ A }, { A }, { A }, { A: 'note' })).toEqual(['A is recorded as a clash but react-aria-components has no different A']);
    // The real packages, with one real export taken away, fail the real check.
    const { ButtonContext: _dropped, ...withoutButtonContext } = UI as Exports;
    expect(racProblems(RAC, withoutButtonContext, MAP)).toEqual(['ButtonContext is not exported']);
    const { mergeProps: _gone, ...withoutMergeProps } = UI as Exports;
    expect(reactAriaProblems(RA, RAC, withoutMergeProps, MAP.reactAriaClashes)).toEqual(['mergeProps is not exported']);
  });
});
