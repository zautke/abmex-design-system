import { defineMain } from '@storybook/react-vite/node';
import { readdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { loadEnv, type Plugin } from 'vite';

const app = fileURLToPath(new URL('..', import.meta.url));
const repo = fileURLToPath(new URL('../../..', import.meta.url));
const env = loadEnv('development', app, 'ABMEX_STORYBOOK_');
if (!env.ABMEX_STORYBOOK_HOST || !env.ABMEX_STORYBOOK_PORT) {
  throw new Error('Missing ABMEX_STORYBOOK_HOST or ABMEX_STORYBOOK_PORT in apps/storybook/.env');
}

// Adobe's starter kits are vendored unedited. Their CSS declares `--radius` and
// `--spacing` on :root and switches colours on prefers-color-scheme. This
// transform puts every kit stylesheet in the `react-aria-kit` cascade layer
// (ordered in preview.css above Tailwind's base), so ABMEX's unlayered tokens
// and src/abmex-skin.css win, and rewrites the kit's dark-scheme media queries
// as `data-mode="dark"` selectors, so the toolbar mode alone decides the mode:
// the :root block in theme.css becomes a [data-mode="dark"] rule, and every
// nested dark or light query becomes `&` under a scope of that mode. It also
// rewrites every px length as rem (see below).
const kitCss = /[\\/]src[\\/]react-aria[\\/].+\.css(\?.*)?$/;
const kitLayer: Plugin = {
  name: 'abmex-react-aria-kit-layer',
  transform(code, id) {
    if (!kitCss.test(id)) return null;
    const css = code
      .replace(/@media \(prefers-color-scheme: dark\) \{(\s*):root \{/g, '[data-mode="dark"] {$1& {')
      .replace(/@media \(prefers-color-scheme: (dark|light)\) \{/g, '&:where([data-mode="$1"], [data-mode="$1"] *) {');
    if (css.includes('prefers-color-scheme')) this.error(`Unhandled prefers-color-scheme query in ${id}`);
    // Every px length becomes rem (16px = 1rem), so the kit scales with the root
    // font size like the system does and computes the same at a 16px root.
    // n/16 is exact in binary, so no value is rounded.
    const sized = css.replace(/(?<![\w.#-])(-?)(\d*\.?\d+)px\b/g, (_, sign: string, n: string) => `${sign}${Number(n) / 16}rem`);
    if (/\dpx\b/.test(sized)) this.error(`Unconverted px length in ${id}`);
    return { code: `@layer react-aria-kit {\n${sized}\n}`, map: null };
  },
};

// A hook story's Code panel shows the harness function that calls the hook
// (`import source from '../_harness/x.tsx?raw'`, cut by `partSource`). The panel
// shows an explicit `docs.source.code` as given, past any transform, so the raw
// module is formatted here, at build time, with the options formatSnippet uses.
const harnessRaw = /[\\/]hooks[\\/]_harness[\\/][^\\/]+\.tsx\?raw$/;
const harnessSource: Plugin = {
  name: 'abmex-harness-source',
  enforce: 'pre',
  async load(id) {
    if (!harnessRaw.test(id)) return null;
    const file = id.slice(0, id.indexOf('?'));
    this.addWatchFile(file);
    const { format } = await import('prettier');
    const code = await format(readFileSync(file, 'utf8'), { parser: 'babel-ts', singleQuote: true, printWidth: 80 });
    return `export default ${JSON.stringify(code)}`;
  },
};

// Each ui-v2 root lists its subcomponents (ABMEX/UI-v2/<Root>/<Part>) after its own
// docs and stories, in composition order, from the list the story-index test checks.
// The sort needs every root named to order one root's children, so the roots are
// listed by name, in the alphabetical order the sort gives unnamed entries.
const v2 = `${repo}packages/ui-v2/src`;
const v2Parts = JSON.parse(readFileSync(`${v2}/contract/__tests__/parts/parts.json`, 'utf8')) as Record<string, Record<string, string> | string>;
const v2Order = (roots: string[]) => roots.sort((a, b) => a.localeCompare(b)).flatMap((root) => {
  const parts = v2Parts[root];
  return typeof parts === 'object' ? [root, ['*', ...Object.keys(parts)]] : [root];
});

export default defineMain({
  framework: '@storybook/react-vite',
  stories: [
    // The repo's governance and decision documents, as root-level doc pages above every group.
    '../src/docs/*.mdx',
    { directory: '../src/react-aria/components/stories', files: '*.stories.tsx', titlePrefix: 'React Aria/Components' },
    { directory: '../src/react-aria/hooks/stories', files: '*.stories.tsx', titlePrefix: 'React Aria/Hooks' },
    '../src/tokens/*.stories.tsx',
    '../src/theme/*.stories.tsx',
    // Negative fixtures for tests/browser/storybook-controls.test.mjs (tagged !dev: never in the sidebar).
    '../src/checks/*.stories.tsx',
    '../../../packages/ui/src/**/*.stories.tsx',
    '../../../packages/ui-v2/src/**/*.stories.tsx',
    '../../../packages/ai/src/components/**/*.stories.tsx',
  ],
  // addon-mcp serves an MCP server (docs-list, docs-show, docs-show-story) on the
  // dev server at the default endpoint /mcp.
  addons: ['@storybook/addon-docs', '@storybook/addon-themes', '@storybook/addon-a11y', '@storybook/addon-mcp', '@storybook/addon-vitest'],
  core: { disableTelemetry: true },
  // react-docgen-typescript reads each component's props from its TypeScript
  // types, so every component story gets controls. Storybook 11's default
  // server-side docgen ignores reactDocgenTypescriptOptions, so it is turned
  // off here (Storybook 11 docs, main-config-typescript; the option is
  // deprecated and goes away in Storybook 12).
  features: { docgenServer: false },
  typescript: {
    reactDocgen: 'react-docgen-typescript',
    reactDocgenTypescriptOptions: {
      // Docgen only reads files in its TypeScript project; this one covers every
      // component source (the typecheck project covers stories only).
      // (`app` and `repo` end in a slash; a doubled slash makes the globs miss.)
      tsconfigPath: `${app}tsconfig.docgen.json`,
      include: [`${app}src/**/*.tsx`, `${repo}packages/ui/src/**/*.tsx`, `${repo}packages/ui-v2/src/**/*.tsx`, `${repo}packages/ai/src/components/**/*.tsx`],
      shouldExtractLiteralValuesFromEnum: true,
      shouldRemoveUndefinedFromOptional: true,
      // Keep the system's own props and React Aria's public props on the
      // components that wrap it; drop every other package's props (the DOM
      // attributes from @types/react above all) and React Aria's pass-through
      // of every DOM event and global attribute (about 70 per component).
      propFilter: (prop) => {
        const file = prop.parent?.fileName ?? prop.declarations?.[0]?.fileName;
        if (!file || !file.includes('node_modules')) return true;
        if (prop.parent && ['GlobalDOMEvents', 'GlobalDOMAttributes'].includes(prop.parent.name)) return false;
        const pkg = file.slice(file.lastIndexOf('node_modules/') + 'node_modules/'.length);
        // The Virtualizer layouts (ABMEX/UI-v2/Virtualizer/<Layout>) take their options from React Stately.
        if (pkg.startsWith('react-stately/') && prop.parent && /^(List|Grid|Waterfall)LayoutOptions$|^TableLayoutProps$/.test(prop.parent.name)) return true;
        return /^(react-aria-components|react-aria|@react-aria|@react-types)\//.test(pkg);
      },
    },
  },
  storySorts: [
    {
      method: 'alphabetical',
      order: [
        'Design System', 'Onboarding', 'Terms', 'Principles', 'Governance', 'Styleguide', 'Tokens', 'Enforcement', 'Intake', 'Base Component Contract', 'Base Library',
        'React Aria', ['Components', 'Hooks'],
        'ABMEX', [
          'Tokens', ['Color', 'Typography', 'Motion', 'Scale', 'Stacking', 'Opacity'],
          'Theme', ['Modes', 'Families', 'Theme controller', 'Theme editor'],
          'UI', ['*', 'Hooks'],
          // Hooks (one story per hook, ABMEX/UI-v2/Hooks/<hookName>) sit below the components.
          'UI-v2', [...v2Order(readdirSync(`${v2}/components`)), '*', 'Hooks', 'Experimental', v2Order(readdirSync(`${v2}/experimental`))],
          'AI', ['Chat', 'Composer', 'Conversations', 'Settings', 'Status', 'Hooks'],
        ],
      ],
    },
  ],
  async viteFinal(config) {
    const { mergeConfig } = await import('vite');
    const tailwindcss = (await import('@tailwindcss/vite')).default;
    const local = (path: string) => `${repo}/${path}`;
    return mergeConfig(config, {
      plugins: [tailwindcss(), kitLayer, harnessSource],
      resolve: {
        dedupe: ['react', 'react-dom'],
        alias: [
          { find: /^@abmex\/storybook\/preview$/, replacement: `${app}/.storybook/preview.tsx` },
          { find: /^@abmex\/themes$/, replacement: local('packages/themes/src/index.ts') },
          { find: /^@abmex\/themes\/motion$/, replacement: local('packages/themes/src/motion.ts') },
          { find: /^@abmex\/themes\/(phosphor|cev|claude)\/(.*)$/, replacement: local('packages/themes/src/$1/$2') },
          { find: /^@abmex\/ui$/, replacement: local('packages/ui/src/index.ts') },
          { find: /^@abmex\/ui-v2$/, replacement: local('packages/ui-v2/src/index.ts') },
          { find: /^@abmex\/ui-v2\/experimental\/(.*)$/, replacement: local('packages/ui-v2/src/experimental/$1/index.ts') },
          { find: /^@abmex\/ui-v2\/(.*)$/, replacement: local('packages/ui-v2/src/components/$1/index.ts') },
        ],
      },
      server: { host: env.ABMEX_STORYBOOK_HOST, port: Number(env.ABMEX_STORYBOOK_PORT), strictPort: true },
      // The Code panel names each component by its function name; the minifier
      // would turn <NavigationTree> into <_>. Keep names in the static build.
      esbuild: { keepNames: true },
    });
  },
});
