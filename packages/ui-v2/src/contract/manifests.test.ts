// CF-01 for @abmex/ui-v2: every component folder has a manifest that passes the
// spec schema, names its folder, and states composition truthfully (CCC-1/2:
// an atom composes nothing, a compound composes at least one system component).
import { readdirSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import Ajv from 'ajv/dist/2020';
import { describe, expect, it } from 'vitest';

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

describe('element-less re-export check', () => {
  it('negative: a local module or a hook folder that is not React Aria fails', () => {
    expect(reExportsRAC("export { Autocomplete } from './Autocomplete';")).toBe(false);
    expect(reExportsRAC("export { useOverflowEdges } from '../../hooks/useOverflowEdges';")).toBe(false);
    expect(reExportsRAC("export { useFilter } from '../../hooks/useFilter';")).toBe(true);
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
    if (files.length === 1 && files[0] === 'index.ts') {
      // Element-less RAC component (contract section 5): re-exported unchanged, no manifest.
      it(`${name} is an unchanged RAC re-export`, () => {
        expect(reExportsRAC(readFileSync(resolve(COMPONENTS, name, 'index.ts'), 'utf8'))).toBe(true);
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
      const source = readFileSync(resolve(COMPONENTS, name, `${name}.tsx`), 'utf8');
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
