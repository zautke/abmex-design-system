// Coverage of the hooks-rac scope (docs/verification/hooks-rac.md), derived at test time:
// - every hook React Aria Components exports (`use*` keys of the installed package);
// - every generic `@abmex/ui` v1 hook (`packages/ui/src/hooks/*.ts` and `use*.ts` in
//   `packages/ui/src/primitives/foundation`), except the AI-domain ones declined below.
// A hook is covered when the ui-v2 root exports it (RAC's own function for RAC hooks), it
// has `src/hooks/<name>/index.ts`, a story titled ABMEX/UI-v2/Hooks/<name>, and a matrix row.
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import * as RAC from 'react-aria-components';
import { describe, expect, it } from 'vitest';
import * as root from '../index';

const ROOT = process.cwd();
const SRC = resolve(ROOT, 'packages/ui-v2/src');
const V1 = resolve(ROOT, 'packages/ui/src');
const matrix = readFileSync(resolve(ROOT, 'docs/verification/hooks-rac.md'), 'utf8');
const exported: Record<string, unknown> = root;

/** Declined v1 hooks and the rule that declines them (owner brief 2026-12-10, STYLEGUIDE section 1 placement). */
const DECLINED: Record<string, string> = {
  useChatPaneController: 'AI domain: belongs in @abmex/ai (CF-20 placement)',
  useInputBarController: 'AI domain: belongs in @abmex/ai (CF-20 placement)',
  useStreamingRate: 'AI domain: belongs in @abmex/ai (CF-20 placement)',
};

const racHooks = Object.keys(RAC).filter((name) => /^use[A-Z]/.test(name)).sort();
const hookFiles = (dir: string) => readdirSync(dir).filter((f) => /^use[A-Z]\w*\.ts$/.test(f)).map((f) => f.replace(/\.ts$/, ''));
const v1Hooks = [...hookFiles(resolve(V1, 'hooks')), ...hookFiles(resolve(V1, 'primitives/foundation'))].sort();

/** Why `name` is not covered, or null. `upstream` is the package's own function for a re-exported hook. */
function gap(name: string, upstream?: unknown): string | null {
  if (typeof exported[name] !== 'function') return `@abmex/ui-v2 does not export ${name}`;
  if (upstream && exported[name] !== upstream) return `${name} is not React Aria's own function`;
  if (!existsSync(resolve(SRC, 'hooks', name, 'index.ts'))) return `no src/hooks/${name}/index.ts`;
  const story = resolve(SRC, 'hooks', name, `${name}.stories.tsx`);
  if (!existsSync(story) || !readFileSync(story, 'utf8').includes(`title: 'ABMEX/UI-v2/Hooks/${name}'`)) return `no story titled ABMEX/UI-v2/Hooks/${name}`;
  if (!new RegExp(`^\\| \`${name}\` \\|`, 'm').test(matrix)) return `no row for ${name} in docs/verification/hooks-rac.md`;
  return null;
}

describe('hooks-rac coverage (derived from the installed packages)', () => {
  it('negative: an uncovered hook is reported', () => {
    expect(gap('useNotAHook')).toMatch(/does not export/);
    expect(gap('useListData', () => {})).toMatch(/not React Aria's own/);
  });

  it('finds the hooks it derives (the scan is not empty)', () => {
    expect(racHooks.length).toBeGreaterThanOrEqual(12);
    expect(v1Hooks.length).toBeGreaterThanOrEqual(4);
  });

  for (const name of racHooks) it(`RAC ${name} is covered`, () => expect(gap(name, (RAC as Record<string, unknown>)[name])).toBeNull());

  for (const name of v1Hooks) {
    it(`v1 ${name} is ${DECLINED[name] ? 'declined with a rule' : 'covered'}`, () => {
      if (DECLINED[name]) expect(matrix).toMatch(new RegExp(`^\\| \`${name}\` \\|.*declined`, 'm'));
      else expect(gap(name)).toBeNull();
    });
  }
});
