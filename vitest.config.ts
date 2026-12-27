import { defineConfig } from 'vitest/config';
import { fileURLToPath } from 'node:url';

const local = (path: string) => fileURLToPath(new URL(path, import.meta.url));

export default defineConfig({
  esbuild: { jsx: 'automatic' },
  resolve: {
    alias: [
      { find: /^@abmex\/themes$/, replacement: local('./packages/themes/src/index.ts') },
      { find: /^@abmex\/ui$/, replacement: local('./packages/ui/src/index.ts') },
      { find: /^@abmex\/ui\/components\/(.*)$/, replacement: local('./packages/ui/src/components/$1') },
      { find: /^@abmex\/ui\/tabs$/, replacement: local('./packages/ui/src/components/tabs/index.ts') },
      { find: /^@abmex\/ui\/theme-toggle$/, replacement: local('./packages/ui/src/components/theme-toggle/index.ts') },
      // ui-v2 story modules run in tests (axe, SSR, story index) against a preview without the
      // Storybook app's CSS and addons; Storybook's own packages resolve from the app.
      { find: /^@abmex\/storybook\/preview$/, replacement: local('./packages/ui-v2/src/contract/__tests__/preview.ts') },
      { find: /^@storybook\/react-vite$/, replacement: local('./apps/storybook/node_modules/@storybook/react-vite/dist/index.js') },
      { find: /^storybook\/test$/, replacement: local('./apps/storybook/node_modules/storybook/dist/test/index.js') },
      // @abmex/ai components import ui-v2 by package name; tests read its source, like Storybook does.
      { find: /^@abmex\/ui-v2$/, replacement: local('./packages/ui-v2/src/index.ts') },
      { find: /^@abmex\/ui-v2\/experimental\/(.*)$/, replacement: local('./packages/ui-v2/src/experimental/$1/index.ts') },
      { find: /^@abmex\/ui-v2\/(.*)$/, replacement: local('./packages/ui-v2/src/components/$1/index.ts') },
      { find: '@', replacement: local('./') },
    ],
  },
  test: {
    maxWorkers: 2,
    include: [
      'tests/**/*.test.{ts,tsx}',
      'packages/*/tests/**/*.test.{ts,tsx}',
      'specification/checks/**/*.test.{ts,tsx}',
      'packages/ui-v2/src/**/*.test.{ts,tsx}',
      'packages/ai/src/components/**/*.test.{ts,tsx}',
    ],
  },
});
