// @vitest-environment jsdom
// Story coverage of @abmex/ui, read from the package's real exports: every exported component is the
// `component` of a story module, a dot part of one that is, or the name a story title ends with; and
// every exported hook is titled ABMEX/UI/Hooks/<hookName> or called in a story file. Contexts and error
// classes render nothing and are left out. @abmex/ui-v2 and @abmex/ai have their own coverage tests
// (packages/ui-v2/src/contract/stories.test.tsx, packages/ai/src/components/coverage.test.ts).
import { describe, expect, it } from 'vitest';
import * as ui from '@abmex/ui';

type Exports = Record<string, unknown>;
interface StoryMeta { title?: string; component?: unknown }
interface CsfStory { meta?: { input?: StoryMeta } }

const modules = import.meta.glob<Record<string, CsfStory | undefined>>('../../packages/ui/src/**/*.stories.tsx', { eager: true });
const sources = Object.values(import.meta.glob<string>('../../packages/ui/src/**/*.stories.tsx', { eager: true, query: '?raw', import: 'default' })).join('\n');
const metas = Object.values(modules).flatMap((module) => Object.values(module).find((story) => story?.meta?.input)?.meta?.input ?? []);

const isComponent = (value: unknown) => typeof value === 'function' || (typeof value === 'object' && value !== null && '$$typeof' in value);

// Shown through a sibling: the throwing form of the hook its provider's story calls.
const SHOWN_IN: Record<string, string> = { useMerlynAdapters: 'useMerlynAdaptersOptional' };

function withoutStory(exported: Exports, stories: StoryMeta[], source: string): string[] {
  const shown = new Set<unknown>();
  for (const { component } of stories) {
    if (!isComponent(component)) continue;
    shown.add(component);
    for (const [key, part] of Object.entries(component as object)) if (/^[A-Z]/.test(key)) shown.add(part);
  }
  const titles = new Set(stories.map(({ title }) => title));
  const names = new Set(stories.map(({ title }) => title?.split('/').pop()));
  return Object.entries(exported)
    .filter(([name, value]) => (/^use[A-Z]/.test(name)
      ? !titles.has(`ABMEX/UI/Hooks/${name}`) && !new RegExp(`\\b${SHOWN_IN[name] ?? name}\\(`).test(source)
      : /^[A-Z][A-Za-z]*[a-z]/.test(name) && !/(Context|Error)$/.test(name) && isComponent(value) && !shown.has(value) && !names.has(name)))
    .map(([name]) => name)
    .sort();
}

describe('@abmex/ui story coverage', () => {
  it('every exported component and hook has a story', () => {
    expect(withoutStory(ui, metas, sources)).toEqual([]);
  });

  it('negative: reports a component, a part and a hook with no story, and accepts a dot part', () => {
    const Part = () => null;
    const Root = Object.assign(() => null, { Part });
    const exported = { Root, RootPart: Part, Lonely: () => null, useThing: () => null };
    expect(withoutStory(exported, [{ title: 'ABMEX/UI/Root', component: Root }], '')).toEqual(['Lonely', 'useThing']);
    expect(withoutStory({ useThing: exported.useThing }, [], 'const x = useThing({ a: 1 });')).toEqual([]);
    expect(withoutStory(exported, [], 'import { useThing }')).toEqual(['Lonely', 'Root', 'RootPart', 'useThing']);
  });
});
