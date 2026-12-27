import { readFile, access } from 'node:fs/promises';
import { resolve, dirname } from 'node:path';
import assert from 'node:assert/strict';
import { test } from 'node:test';

const stylesheet = resolve('packages/ui/dist/styles.css');
const packageRoot = resolve('packages/ui');
test('component families have explicit, built JavaScript and type exports', async () => {
  const manifest = JSON.parse(await readFile('packages/ui/package.json', 'utf8'));
  for (const family of ['chat', 'composer', 'conversations', 'settings', 'status', 'theme']) {
    const entry = manifest.exports[`./components/${family}`];
    assert.ok(entry, `Missing public ${family} entry`);
    await access(resolve('packages/ui', entry.import));
    await access(resolve('packages/ui', entry.types));
  }
});

test('primitive metadata and declarations match the public package identity', async () => {
  const manifest = JSON.parse(await readFile(resolve(packageRoot, 'package.json'), 'utf8'));
  assert.ok(manifest.files.includes('dist'), 'The published package must include built artifacts');
  const contract = await readFile('docs/continuity/BASE_COMPONENT_CONTRACT.md', 'utf8');
  const contractRevision = /^Revision: ([\d.]+)/m.exec(contract)?.[1];
  assert.ok(contractRevision, 'Missing base component contract revision');

  const publicFiles = {
    manifest: manifest.exports['./primitive-manifest.json'],
    schema: manifest.exports['./primitive-options.schema.json'],
    styles: manifest.exports['./styles.css'],
  };
  for (const path of Object.values(publicFiles)) await access(resolve(packageRoot, path));

  const metadata = JSON.parse(await readFile(resolve(packageRoot, publicFiles.manifest), 'utf8'));
  const schema = JSON.parse(await readFile(resolve(packageRoot, publicFiles.schema), 'utf8'));
  const identity = {
    schemaVersion: 1,
    packageName: manifest.name,
    packageVersion: manifest.version,
    contractRevision,
  };
  assert.deepEqual({
    schemaVersion: metadata.schemaVersion,
    packageName: metadata.packageName,
    packageVersion: metadata.packageVersion,
    contractRevision: metadata.contractRevision,
  }, identity);
  assert.deepEqual(schema['x-abmex'], identity);
  assert.deepEqual(metadata.components.map(component => component.name), [
    'Text', 'Icon', 'Button', 'IconButton', 'BaseLayoutContainer', 'LayoutContainer',
  ]);
  assert.deepEqual(schema.oneOf.map(item => item.properties.component.const), metadata.components.map(component => component.name));

  const declarations = await readFile(resolve(packageRoot, manifest.types.replace('./', '')), 'utf8');
  for (const name of ['Text', 'Icon', 'Button', 'IconButton', 'BaseLayoutContainer', 'LayoutContainer']) {
    assert.match(declarations, new RegExp(`\\b${name}\\b`), `Missing ${name} from public declarations`);
  }
  assert.ok(manifest.sideEffects.includes('**/*.css'), 'CSS must remain marked as a package side effect');
});

test('shipped CSS works without a consumer Tailwind compiler', async () => {
  const css = await readFile(stylesheet, 'utf8');
  assert.doesNotMatch(css, /@(import|source|theme|utility|apply|custom-variant)\b/);
  assert.match(css, /\.flex\s*\{/);
  assert.match(css, /\.theme-transitioning/);
  for (const [, url] of css.matchAll(/url\(["']?([^\s)'"\n]+)["']?\)/g)) {
    if (!url.startsWith('data:')) await access(resolve(dirname(stylesheet), url));
  }
});

test('themes ships the cev family and the MUI adapter', async () => {
  const manifest = JSON.parse(await readFile('packages/themes/package.json', 'utf8'));
  await access(resolve('packages/themes', manifest.exports['./mui'].import));
  await access(resolve('packages/themes', manifest.exports['./mui'].types));
  const css = await readFile(resolve('packages/themes/dist/cev/cev.tokens.css'), 'utf8');
  assert.match(css, /\[data-theme="cev"\]\[data-mode="light"\]/);
  await assert.rejects(access(resolve('packages/themes/dist/cev/build')));
});

test('themes ships the claude family and the three org default fonts', async () => {
  const css = await readFile(resolve('packages/themes/dist/claude/claude.tokens.css'), 'utf8');
  assert.match(css, /\[data-theme="claude"\]\[data-mode="light"\]/);
  await assert.rejects(access(resolve('packages/themes/dist/claude/build')));
  const fonts = await readFile(resolve('packages/themes/dist/phosphor/phosphor.fonts.css'), 'utf8');
  for (const family of ['Rethink Sans', 'Newsreader', 'Victor Mono']) assert.ok(fonts.includes(`font-family: "${family}"`), family);
  for (const [, url] of fonts.matchAll(/url\("([^"]+)"\)/g)) await access(resolve('packages/themes/dist/phosphor', url));
});

test('Tailwind compiles the phosphor bridge with the cev overlay; dark:/light: follow data-mode', async () => {
  const { compile } = await import('tailwindcss');
  const themes = resolve('packages/themes/dist');
  const loadStylesheet = async (id, base) => {
    const path = id === 'tailwindcss' ? resolve('node_modules/tailwindcss/index.css') : resolve(base, id);
    return { path, base: dirname(path), content: await readFile(path, 'utf8') };
  };
  const input = '@import "tailwindcss";\n@import "./phosphor/phosphor.tailwind.css";\n@import "./cev/cev.tokens.css";';
  const { build } = await compile(input, { base: themes, loadStylesheet });
  const css = build(['bg-primary', 'rounded-base', 'dark:hidden', 'light:hidden']);
  assert.match(css, /\.bg-primary\s*\{[^}]*var\(--primary\)/);
  assert.match(css, /\.rounded-base\s*\{[^}]*var\(--radius\)/);
  assert.match(css, /\[data-theme="cev"\] \[data-mode="light"\]/); // nested scope re-resolves
  // data-mode is the only mode selector: no legacy .dark/.light or data-theme="dark" spellings.
  for (const variant of ['dark', 'light']) {
    const at = css.indexOf(`.${variant}\\:hidden`);
    const rule = at < 0 ? '' : css.slice(at).split('display: none')[0].replaceAll(`.${variant}\\:hidden`, '');
    assert.ok(at >= 0, `missing ${variant}:hidden`);
    for (const scope of ['[data-mode="dark"]', '[data-mode="light"]']) assert.ok(rule.includes(scope), `${variant}: ${scope}`);
    for (const legacy of ['.dark', '.light', '[data-theme="dark"]', '[data-theme="light"]']) assert.ok(!rule.includes(legacy), `${variant}: legacy ${legacy}`);
  }
});

test('non-colour token categories compile to utilities and collapse under reduced motion', async () => {
  const { compile } = await import('tailwindcss');
  const themes = resolve('packages/themes/dist');
  const loadStylesheet = async (id, base) => {
    const path = id === 'tailwindcss' ? resolve('node_modules/tailwindcss/index.css') : resolve(base, id);
    return { path, base: dirname(path), content: await readFile(path, 'utf8') };
  };
  const { build } = await compile('@import "tailwindcss";\n@import "./phosphor/phosphor.tailwind.css";', { base: themes, loadStylesheet });
  const css = build(['z-layer-modal', 'opacity-disabled', 'duration-fast', 'ease-overshoot', 'animate-fade-in', 'animate-shimmer', 'rounded-field', 'text-2xs']);
  assert.match(css, /\.z-layer-modal\s*\{[^}]*z-index: var\(--layer-modal\)/);
  assert.match(css, /\.opacity-disabled\s*\{[^}]*opacity: var\(--opacity-disabled\)/);
  assert.match(css, /\.duration-fast\s*\{[^}]*transition-duration: var\(--duration-fast\)/);
  assert.match(css, /\.ease-overshoot\s*\{/);
  assert.match(css, /\.animate-fade-in\s*\{/);
  assert.match(css, /@keyframes fade-in\b/);
  assert.match(css, /@keyframes shimmer\b/);
  assert.match(css, /\.rounded-field\s*\{/);
  assert.match(css, /\.text-2xs\s*\{/);
  assert.match(css, /--layer-modal: 40/);
  // Looping animations stop under reduced motion; a 1ms loop would flicker.
  assert.match(css, /prefers-reduced-motion: reduce\)\s*\{\s*\.animate-shimmer, \.animate-pulse-subtle, \.animate-progress-indeterminate\s*\{\s*animation: none/);
  // Every duration token collapses in one place; the old spelling aliases the new one.
  const motion = await readFile(resolve(themes, 'phosphor/motion.css'), 'utf8');
  const reduced = motion.split('prefers-reduced-motion: reduce')[1];
  for (const name of ['duration', 'duration-fast', 'duration-pop', 'duration-tab-enter']) assert.match(reduced, new RegExp(`--${name}: 1ms`));
  assert.match(motion, /--pop-duration: var\(--duration-pop\)/);
});

test('the React Aria layer adds the plugin variants, tw-animate-css and the full token map; v1 never imports it', async () => {
  const { compile } = await import('tailwindcss');
  const { createRequire } = await import('node:module');
  const themes = resolve('packages/themes/dist');
  const need = createRequire(resolve('packages/themes/package.json'));
  const loadStylesheet = async (id, base) => {
    const style = async (pkg) => resolve('packages/themes/node_modules', pkg, JSON.parse(await readFile(resolve('packages/themes/node_modules', pkg, 'package.json'), 'utf8')).main);
    const path = id === 'tailwindcss' ? resolve('node_modules/tailwindcss/index.css') : id.startsWith('.') ? resolve(base, id) : await style(id);
    return { path, base: dirname(path), content: await readFile(path, 'utf8') };
  };
  const loadModule = async (id) => ({ path: need.resolve(id), base: themes, module: need(id) });
  const input = '@import "tailwindcss";\n@import "./phosphor/phosphor.tailwind.css";\n@import "./phosphor/react-aria.tailwind.css";';
  const { build } = await compile(input, { base: themes, loadStylesheet, loadModule });
  const css = build(['selected:bg-primary', 'hover:bg-surface-2', 'orientation-vertical:flex-col', 'placement-top:mb-2', 'entering:animate-in', 'entering:fade-in',
    'entering:animation-duration-fast', 'w-(--trigger-width)', 'text-display-xl', 'ease-tab-enter', 'ease-pop-in', 'duration-pop', 'rounded-tab-flare', 'border-hairline',
    'outline-focus-ring', 'font-display-weight', 'tracking-display']);
  assert.match(css, /\.selected\\:bg-primary(?:\s*\{\s*&)?\[data-selected\]/);
  assert.match(css, /(?:\.hover\\:bg-surface-2\s*\{\s*@media \(hover: hover\)\s*\{\s*&|@media \(hover: hover\)\s*\{\s*\.hover\\:bg-surface-2):is\(:where\(\[data-rac\]\)\[data-hovered\], :where\(:not\(\[data-rac\]\)\):hover\)/);
  assert.match(css, /\.orientation-vertical\\:flex-col(?:\s*\{\s*&)?\[data-orientation="vertical"\]/);
  assert.match(css, /\.placement-top\\:mb-2(?:\s*\{\s*&)?\[data-placement="top"\]/);
  assert.match(css, /\.entering\\:animate-in(?:\s*\{\s*&)?\[data-entering\]\s*\{\s*animation: enter /);
  assert.match(css, /--tw-animation-duration: var\(--duration-fast\)/);
  assert.match(css, /width: var\(--trigger-width\)/);
  assert.match(css, /\.text-display-xl\s*\{[^}]*font-size: 2\.5rem/);
  assert.match(css, /\.ease-pop-in\s*\{[^}]*var\(--pop-in-ease\)/);
  assert.match(css, /\.duration-pop\s*\{[^}]*transition-duration: var\(--duration-pop\)/);
  for (const name of ['rounded-tab-flare', 'border-hairline', 'outline-focus-ring', 'font-display-weight', 'tracking-display', 'ease-tab-enter']) assert.match(css, new RegExp(`\\.${name}\\s*\\{`), name);
  // N: without the layer the plugin variants do not exist (v1's compile, which imports only the theme file)
  const bare = await compile('@import "tailwindcss";\n@import "./phosphor/phosphor.tailwind.css";', { base: themes, loadStylesheet, loadModule });
  assert.doesNotMatch(bare.build(['selected:bg-primary', 'entering:animate-in']), /data-selected|data-entering/);
  assert.doesNotMatch(await readFile('packages/ui/src/styles/tailwind.css', 'utf8'), /react-aria\.tailwind\.css/);
});

// Lengths are rem (16px = 1rem); a px length is allowed only as a listed
// exception, each recorded in docs/governance/TOKENS.md ("px exceptions").
const PX_LENGTH = /(?<![\w.#-])-?(?:\d*\.)?\d+px\b/g;
const PX_EXCEPTIONS = [
  { file: 'phosphor/phosphor.tokens.css', text: '--border-width: 1px;' },
];
const stripComments = (text) => text.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|\s)\/\/.*$/gm, '$1');
const pxLengths = (text) => (stripComments(text).match(PX_LENGTH) ?? []).filter((v) => !/^-?0*\.?0+px$/.test(v));

test('built theme CSS has no px length except the listed hairline exceptions', async () => {
  const { readdir } = await import('node:fs/promises');
  const themes = resolve('packages/themes/dist');
  const files = (await readdir(themes, { recursive: true })).filter((f) => f.endsWith('.css'));
  assert.ok(files.length >= 5, 'theme CSS is built');
  const found = [];
  for (const file of files) {
    let text = stripComments(await readFile(resolve(themes, file), 'utf8'));
    for (const exception of PX_EXCEPTIONS.filter((e) => e.file === file)) {
      assert.ok(text.includes(exception.text), `stale px exception: ${file} ${exception.text}`);
      text = text.replace(exception.text, '');
    }
    for (const value of pxLengths(text)) found.push(`${file}: ${value}`);
  }
  assert.deepEqual(found, []);
});

test('@abmex/ui source has no literal px length', async () => {
  const { readdir } = await import('node:fs/promises');
  const src = resolve('packages/ui/src');
  const files = (await readdir(src, { recursive: true }))
    .filter((f) => /\.(tsx?|css)$/.test(f) && !/\.(stories|test)\.tsx?$/.test(f));
  const found = [];
  for (const file of files) for (const value of pxLengths(await readFile(resolve(src, file), 'utf8'))) found.push(`${file}: ${value}`);
  assert.deepEqual(found, []);
});
