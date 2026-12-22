import { defineConfig, loadEnv } from 'vite';
import { fileURLToPath } from 'node:url';
const root = fileURLToPath(new URL('.', import.meta.url));
const env = loadEnv('development', root, 'ABMEX_DEMO_');
if (!env.ABMEX_DEMO_HOST || !env.ABMEX_DEMO_PORT || !env.ABMEX_DEMO_ALLOWED_HOSTS) throw new Error('Set ABMEX_DEMO_HOST, ABMEX_DEMO_PORT and ABMEX_DEMO_ALLOWED_HOSTS in demo/.env');
export default defineConfig({ root, esbuild: { jsx: 'automatic' }, server: { host: env.ABMEX_DEMO_HOST, port: Number(env.ABMEX_DEMO_PORT), strictPort: true, allowedHosts: env.ABMEX_DEMO_ALLOWED_HOSTS.split(',') } });
