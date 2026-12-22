import { fileURLToPath } from 'node:url';
import { defineConfig, loadEnv } from 'vite';

const envDirectory = fileURLToPath(new URL('.', import.meta.url));

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, envDirectory, '');
  if (!env.APP_HOST || !env.APP_PORT || !env.APP_ALLOWED_HOSTS) {
    throw new Error('Set APP_HOST, APP_PORT and APP_ALLOWED_HOSTS in demo-sidebar/.env');
  }
  return {
    root: envDirectory,
    server: {
      host: env.APP_HOST,
      port: Number(env.APP_PORT),
      strictPort: true,
      // `preview` inherits this list.
      allowedHosts: env.APP_ALLOWED_HOSTS.split(','),
    },
    preview: { host: env.APP_HOST, port: Number(env.APP_PORT), strictPort: true },
    esbuild: { jsx: 'automatic' },
  };
});
