// Story tests (@storybook/addon-vitest): every story renders in headless Chromium,
// with its play function and the a11y addon's checks. Run from this package so the
// Storybook MCP server's test-run tool and `pnpm test:stories` find this config.
import { createServer, type AddressInfo } from 'node:net';
import { fileURLToPath } from 'node:url';
import { storybookTest } from '@storybook/addon-vitest/vitest-plugin';
import { playwright } from '@vitest/browser-playwright';
import { defineConfig } from 'vitest/config';

// Vitest's browser server insists on port 63315, so story tests in two worktrees at once would
// fail with "Port 63315 is already in use". Each run takes a free port instead.
const port = await new Promise<number>((resolve) => {
  const probe = createServer().listen(0, () => {
    const free = (probe.address() as AddressInfo).port;
    probe.close(() => resolve(free));
  });
});

// Stories outside this package (packages/ui, packages/ui-v2) import storybook/test, which
// only this package installs; without the alias Vite's dependency scan aborts and the run
// re-bundles mid-way, failing story imports.
export default defineConfig({
  resolve: { alias: { 'storybook/test': fileURLToPath(import.meta.resolve('storybook/test')) } },
  // Pre-bundle every dependency before the first test: the scan starts from the stories and the two
  // package roots, so a dependency first met mid-run cannot trigger a re-bundle and a test reload.
  optimizeDeps: {
    entries: ['src/**/*.stories.tsx', '../../packages/ui/src/**/*.stories.tsx', '../../packages/ui-v2/src/**/*.stories.tsx', '../../packages/ai/src/components/**/*.stories.tsx', '../../packages/ui-v2/src/index.ts', '../../packages/ui/src/index.ts'],
  },
  // React Aria's Virtualizer reads process.env.VIRT_ON (under NODE_ENV "test" it lays out every item
  // unless that is set). A browser has no `process`, so the read throws there; and these tests run in
  // a real browser with real layout, so the Virtualizer stories virtualize as they do for a reader.
  define: { 'process.env.VIRT_ON': JSON.stringify('1') },
  test: {
    projects: [
      {
        // Inherit the alias above: the dependency scan runs per project.
        extends: true,
        plugins: [storybookTest({ configDir: fileURLToPath(new URL('.storybook', import.meta.url)) })],
        test: {
          name: 'storybook',
          browser: { enabled: true, headless: true, api: { port }, provider: playwright({}), instances: [{ browser: 'chromium' }] },
        },
      },
    ],
  },
});
