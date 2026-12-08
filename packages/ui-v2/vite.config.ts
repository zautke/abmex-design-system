import { defineConfig } from 'vite';
import dts from 'vite-plugin-dts';
import { resolve } from 'node:path';

const SRC_DIR = resolve(__dirname, 'src');

// Mirrors packages/ui: ESM only, one module per source file (CF-32 per-component
// entries), every dependency external so consumers resolve one React and one RAC.
export default defineConfig({
  plugins: [dts({ exclude: ['src/**/*.test.tsx', 'src/**/*.stories.tsx'] })],
  build: {
    lib: {
      entry: [
        resolve(__dirname, 'src/index.ts'),
        resolve(__dirname, 'src/components/Button/index.ts'),
        resolve(__dirname, 'src/components/Disclosure/index.ts'),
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
