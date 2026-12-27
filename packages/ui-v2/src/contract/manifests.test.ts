// CF-01 for @abmex/ui-v2: every component folder has a manifest that passes the
// spec schema, names its folder, and states composition truthfully (CCC-1/2:
// an atom composes nothing, a compound composes at least one system component).
import { readdirSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import Ajv from 'ajv/dist/2020';
import { describe, expect, it } from 'vitest';
import { onUtilitiesPage } from './__tests__/utilities-page';

const ROOT = process.cwd();
const SRC = resolve(ROOT, 'packages/ui-v2/src');
const schema = JSON.parse(readFileSync(resolve(ROOT, 'specification/checks/manifest.schema.json'), 'utf8'));
const validate = new Ajv({ strict: false }).compile(schema);

// An element-less folder re-exports RAC (a subpath, or the main entry for a value no subpath has) and nothing else. A hook it keeps for compatibility
// (Autocomplete's useFilter) comes from that hook's folder, which must itself re-export React Aria.
function reExportsRAC(source: string, from = /from 'react-aria-components['/]/): boolean {
  return source.match(/^export .* from '([^']+)';$/gm)?.every((line) => {
    const hook = /from '\.\.\/\.\.\/hooks\/(\w+)'/.exec(line)?.[1];
    return hook ? reExportsRAC(readFileSync(resolve(SRC, 'hooks', hook, 'index.ts'), 'utf8'), /from 'react-aria(-components)?\//) : from.test(line);
  }) ?? false;
}

/**
 * What makes a folder without a manifest more than an unchanged RAC re-export that is visible in
 * Storybook, or []. Such a folder holds `index.ts` (which re-exports React Aria and nothing else)
 * and story modules, one of them the root's (`<Name>.stories.tsx`, titled ABMEX/UI-v2/<Name>):
 * owner ruling 2026-12-12, everything ui-v2 exports is visible in Storybook. A folder whose
 * exports have nothing to render (contexts, classes, providers) may have no story when the docs
 * page ABMEX/UI-v2/Contexts and utilities shows every value it exports (`shown`). Anything else
 * in the folder is a component of ui-v2's own and needs a manifest.
 */
function reExportFolderProblems(name: string, files: string[], read: (file: string) => string, shown: (exported: string) => boolean = () => false): string[] {
  const problems: string[] = [];
  for (const file of files) {
    if (file !== 'index.ts' && !file.endsWith('.stories.tsx')) problems.push(`${file} is neither index.ts nor a story module`);
  }
  const index = files.includes('index.ts') ? read('index.ts') : '';
  if (!index || !reExportsRAC(index)) problems.push('index.ts does not re-export React Aria unchanged');
  const story = `${name}.stories.tsx`;
  if (files.includes(story)) {
    if (!read(story).includes(`title: 'ABMEX/UI-v2/${name}'`)) problems.push(`${story} is not titled ABMEX/UI-v2/${name}`);
    return problems;
  }
  // The value exports of index.ts (`export { A, B as C } from`), by the name they are exported under.
  const values = [...index.matchAll(/^export \{([^}]*)\} from/gm)].flatMap((match) => match[1]!.split(',').map((part) => part.trim()).filter((part) => part && !part.startsWith('type ')).map((part) => part.split(' as ').at(-1)!));
  const hidden = values.filter((exported) => !shown(exported));
  if (!values.length || hidden.length) problems.push(`no story module ${story}${hidden.length ? `, and the Contexts and utilities page does not show ${hidden.join(', ')}` : ''}`);
  return problems;
}

describe('element-less re-export check', () => {
  it('negative: a local module or a hook folder that is not React Aria fails', () => {
    expect(reExportsRAC("export { Autocomplete } from './Autocomplete';")).toBe(false);
    expect(reExportsRAC("export { useOverflowEdges } from '../../hooks/useOverflowEdges';")).toBe(false);
    expect(reExportsRAC("export { useFilter } from '../../hooks/useFilter';")).toBe(true);
  });

  it('negative: a folder with a module of its own, without its root story, or with a mis-titled one fails', () => {
    const index = "export { Focusable } from 'react-aria-components/Focusable';";
    const story = "title: 'ABMEX/UI-v2/Focusable',";
    const read = (files: Record<string, string>) => (file: string) => files[file] ?? '';
    expect(reExportFolderProblems('Focusable', ['index.ts', 'Focusable.stories.tsx'], read({ 'index.ts': index, 'Focusable.stories.tsx': story }))).toEqual([]);
    // A child entry (ABMEX/UI-v2/<Name>/<Child>) is a story module too.
    expect(reExportFolderProblems('Focusable', ['index.ts', 'Focusable.stories.tsx', 'Child.stories.tsx'], read({ 'index.ts': index, 'Focusable.stories.tsx': story }))).toEqual([]);
    expect(reExportFolderProblems('Focusable', ['index.ts', 'Focusable.stories.tsx', 'Focusable.tsx'], read({ 'index.ts': index, 'Focusable.stories.tsx': story }))).toEqual(['Focusable.tsx is neither index.ts nor a story module']);
    expect(reExportFolderProblems('Focusable', ['index.ts', 'Focusable.stories.tsx', 'Focusable.test.tsx'], read({ 'index.ts': index, 'Focusable.stories.tsx': story }))).toEqual(['Focusable.test.tsx is neither index.ts nor a story module']);
    expect(reExportFolderProblems('Focusable', ['index.ts'], read({ 'index.ts': index }))).toEqual(['no story module Focusable.stories.tsx, and the Contexts and utilities page does not show Focusable']);
    // Exports with nothing to render need no story when the Contexts and utilities page shows each of them.
    const utilities = "export { Provider, DEFAULT_SLOT, ButtonContext } from 'react-aria-components/slots';\nexport type { ContextValue } from 'react-aria-components/slots';";
    const shown = (exported: string) => exported.endsWith('Context') || ['Provider', 'DEFAULT_SLOT'].includes(exported);
    expect(reExportFolderProblems('slots', ['index.ts'], read({ 'index.ts': utilities }), shown)).toEqual([]);
    expect(reExportFolderProblems('slots', ['index.ts'], read({ 'index.ts': utilities }), (exported) => exported !== 'DEFAULT_SLOT')).toEqual(['no story module slots.stories.tsx, and the Contexts and utilities page does not show DEFAULT_SLOT']);
    expect(onUtilitiesPage('ButtonContext') && onUtilitiesPage('Provider') && !onUtilitiesPage('Focusable')).toBe(true);
    expect(reExportFolderProblems('Focusable', ['index.ts', 'Focusable.stories.tsx'], read({ 'index.ts': index, 'Focusable.stories.tsx': "title: 'ABMEX/UI-v2/Other'," }))).toEqual(['Focusable.stories.tsx is not titled ABMEX/UI-v2/Focusable']);
    expect(reExportFolderProblems('Focusable', ['index.ts', 'Focusable.stories.tsx'], read({ 'index.ts': "export { Focusable } from './Focusable';", 'Focusable.stories.tsx': story }))).toEqual(['index.ts does not re-export React Aria unchanged']);
  });
});

// GOVERNANCE.md lifecycle: alpha means "exported under /experimental", so an alpha
// component lives in src/experimental (entry @abmex/ui-v2/experimental/<Name>) and
// nothing else does.
describe('ui-v2 manifests', () => {
  for (const [area, COMPONENTS, entryPrefix] of [
    ['components', resolve(SRC, 'components'), '@abmex/ui-v2/'],
    ['experimental', resolve(SRC, 'experimental'), '@abmex/ui-v2/experimental/'],
  ] as const) for (const name of readdirSync(COMPONENTS)) {
    const files = readdirSync(resolve(COMPONENTS, name));
    if (!files.includes(`${name}.manifest.json`)) {
      // Element-less RAC component (contract section 5): re-exported unchanged, no manifest;
      // the folder holds index.ts and the story modules that show it in Storybook.
      it(`${name} is an unchanged RAC re-export with its stories`, () => {
        expect(reExportFolderProblems(name, files, (file) => readFileSync(resolve(COMPONENTS, name, file), 'utf8'), onUtilitiesPage)).toEqual([]);
      });
      continue;
    }
    it(`${name}.manifest.json is valid and true to its folder`, () => {
      const manifest = JSON.parse(readFileSync(resolve(COMPONENTS, name, `${name}.manifest.json`), 'utf8'));
      expect(validate(manifest), JSON.stringify(validate.errors)).toBe(true);
      expect(manifest.name).toBe(name);
      expect(manifest.package).toBe('@abmex/ui-v2');
      expect(manifest.entry).toBe(`${entryPrefix}${name}`);
      expect(manifest.lifecycle.status === 'alpha', `${name}: alpha if and only if under src/experimental`).toBe(area === 'experimental');
      expect(Object.values(manifest.partMap).every((slot) => manifest.parts.includes(slot))).toBe(true);
      expect(manifest.kind === 'atom' ? manifest.composes.length === 0 : manifest.composes.length > 0).toBe(true);
      // The component's module and the modules of its own folder it imports (CodeBlock's `useCodeBlock`).
      const main = readFileSync(resolve(COMPONENTS, name, `${name}.tsx`), 'utf8');
      const own = new Set([...main.matchAll(/from '\.\/(\w+)'/g)].map((m) => `${m[1]}.tsx`));
      const source = [main, ...readdirSync(resolve(COMPONENTS, name)).filter((file) => own.has(file)).map((file) => readFileSync(resolve(COMPONENTS, name, file), 'utf8'))].join('\n');
      if (manifest.kind === 'atom') {
        // An atom renders no system component; it may reuse a sibling's recipe (`*Variants`) or types.
        for (const [, names] of source.matchAll(/import\s+(?!type\b)\{([^}]*)\}\s+from\s+'\.\.\/[A-Z]/g)) {
          for (const name of names!.split(',').map((n) => n.trim()).filter(Boolean)) {
            expect(name.startsWith('type ') || /Variants$/.test(name), `${name} in atom ${manifest.name}`).toBe(true);
          }
        }
      }
      // A compound may render a component through a sibling's part helper (dateFieldParts, calendarParts):
      // look one module deep.
      const imported = (text: string) => [...text.matchAll(/from '\.\.\/(?:\.\.\/components\/)?([A-Z]\w*)\//g)].map((m) => m[1]!);
      const reachable = new Set(imported(source));
      for (const sibling of [...reachable]) {
        for (const name of imported(readFileSync(resolve(SRC, 'components', sibling, `${sibling}.tsx`), 'utf8'))) reachable.add(name);
      }
      for (const used of manifest.composes) expect(reachable, `${name} composes ${used}`).toContain(used);
    });
  }
});
