import { defineMain } from '@storybook/react-vite/node';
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
// nested dark or light query becomes `&` under a scope of that mode.
const kitCss = /[\\/]src[\\/]react-aria[\\/].+\.css(\?.*)?$/;
const kitLayer: Plugin = {
  name: 'abmex-react-aria-kit-layer',
  transform(code, id) {
    if (!kitCss.test(id)) return null;
    const css = code
      .replace(/@media \(prefers-color-scheme: dark\) \{(\s*):root \{/g, '[data-mode="dark"] {$1& {')
      .replace(/@media \(prefers-color-scheme: (dark|light)\) \{/g, '&:where([data-mode="$1"], [data-mode="$1"] *) {');
    if (css.includes('prefers-color-scheme')) this.error(`Unhandled prefers-color-scheme query in ${id}`);
    return { code: `@layer react-aria-kit {\n${css}\n}`, map: null };
  },
};

export default defineMain({
  framework: '@storybook/react-vite',
  stories: [
    { directory: '../src/react-aria/components/stories', files: '*.stories.tsx', titlePrefix: 'React Aria/Components' },
    { directory: '../src/react-aria/hooks/stories', files: '*.stories.tsx', titlePrefix: 'React Aria/Hooks' },
    '../src/tokens/*.stories.tsx',
    '../src/theme/*.stories.tsx',
    '../../../packages/ui/src/**/*.stories.tsx',
    '../../../packages/ui-v2/src/**/*.stories.tsx',
  ],
  addons: ['@storybook/addon-docs', '@storybook/addon-themes', '@storybook/addon-a11y'],
  core: { disableTelemetry: true },
  storySorts: [
    {
      method: 'alphabetical',
      order: [
        'React Aria', ['Components', 'Hooks'],
        'ABMEX', [
          'Tokens', ['Color', 'Typography', 'Motion', 'Scale', 'Stacking', 'Opacity'],
          'Theme', ['Modes', 'Families', 'Theme controller', 'Theme editor'],
          'Components',
          'Hooks',
          'UI-v2',
        ],
      ],
    },
  ],
  async viteFinal(config) {
    const { mergeConfig } = await import('vite');
    const tailwindcss = (await import('@tailwindcss/vite')).default;
    const local = (path: string) => `${repo}/${path}`;
    return mergeConfig(config, {
      plugins: [tailwindcss(), kitLayer],
      resolve: {
        dedupe: ['react', 'react-dom'],
        alias: [
          { find: /^@abmex\/storybook\/preview$/, replacement: `${app}/.storybook/preview.tsx` },
          { find: /^@abmex\/themes$/, replacement: local('packages/themes/src/index.ts') },
          { find: /^@abmex\/themes\/motion$/, replacement: local('packages/themes/src/motion.ts') },
          { find: /^@abmex\/themes\/(phosphor|cev)\/(.*)$/, replacement: local('packages/themes/src/$1/$2') },
          { find: /^@abmex\/ui$/, replacement: local('packages/ui/src/index.ts') },
        ],
      },
      server: { host: env.ABMEX_STORYBOOK_HOST, port: Number(env.ABMEX_STORYBOOK_PORT), strictPort: true },
    });
  },
});
