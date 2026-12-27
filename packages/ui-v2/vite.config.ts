import { defineConfig } from 'vite';
import dts from 'vite-plugin-dts';
import { readdirSync } from 'node:fs';
import { resolve } from 'node:path';

const SRC_DIR = resolve(__dirname, 'src');

// Mirrors packages/ui: ESM only, one module per source file (CF-32 per-component
// entries), every dependency external so consumers resolve one React and one RAC.
export default defineConfig({
  plugins: [dts({ exclude: ['src/**/*.test.ts', 'src/**/*.test.tsx', 'src/**/*.stories.tsx', 'src/**/__tests__/**'] })],
  build: {
    lib: {
      entry: [
        resolve(__dirname, 'src/index.ts'),
        // Alpha components live under src/experimental and ship as `@abmex/ui-v2/experimental/<Name>` (GOVERNANCE.md lifecycle).
        ...['components', 'experimental'].flatMap((dir) => readdirSync(resolve(SRC_DIR, dir)).map((name) => resolve(SRC_DIR, dir, name, 'index.ts'))),
        // The same components without a bundled highlighter: `@abmex/ui-v2/<Name>/light`.
        ...['CodeBlock', 'MarkdownRenderer'].map((name) => resolve(SRC_DIR, 'components', name, 'light/index.ts')),
      ],
      formats: ['es'],
      fileName: (_format, name) => `${name}.js`,
    },
    rollupOptions: {
      external: (id) => !id.startsWith('.') && !resolve(id).startsWith(SRC_DIR),
      output: { preserveModules: true, preserveModulesRoot: 'src', entryFileNames: '[name].js' },
    },
    sourcemap: true,
    target: 'es2022',
    minify: false,
    emptyOutDir: true,
  },
});
