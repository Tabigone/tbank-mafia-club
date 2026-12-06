import vinext from 'vinext';
import { defineConfig } from 'vite';
import { mkdirSync } from 'node:fs';
import path from 'node:path';

export default defineConfig(async () => {
  const runtime = path.resolve('.local-runtime');
  mkdirSync(runtime, { recursive: true });
  process.env.WRANGLER_SEND_METRICS = 'false';
  process.env.WRANGLER_WRITE_LOGS = 'false';
  process.env.WRANGLER_LOG_PATH = path.join(runtime, 'logs');
  process.env.WRANGLER_REGISTRY_PATH = path.join(runtime, 'dev-registry');
  const { cloudflare } = await import('@cloudflare/vite-plugin');
  return {
    server: { host: '127.0.0.1', port: 5173 },
    plugins: [vinext(), cloudflare({
      configPath: path.join(runtime, 'wrangler.local.json'),
      inspectorPort: false,
      viteEnvironment: { name: 'rsc', childEnvironments: ['ssr'] },
    })],
  };
});
