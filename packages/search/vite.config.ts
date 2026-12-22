import { defineConfig } from 'vite';
import dts from 'vite-plugin-dts';
import { resolve } from 'node:path';

// Same shape as packages/ai: ESM only, modules preserved. No dependencies, so nothing is external.
export default defineConfig({
  plugins: [dts({ insertTypesEntry: true, rollupTypes: false, include: ['src'] })],
  build: {
    lib: { entry: [resolve(__dirname, 'src/index.ts')], formats: ['es'], fileName: (_format, name) => `${name}.js` },
    rollupOptions: { output: { preserveModules: true, preserveModulesRoot: 'src', entryFileNames: '[name].js' } },
    sourcemap: true,
    target: 'es2022',
    minify: false,
    emptyOutDir: true,
  },
});
