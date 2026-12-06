import { spawnSync } from 'node:child_process';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const root = fileURLToPath(new URL('../', import.meta.url));
process.chdir(root);
const runtime = path.join(root, '.local-runtime');
mkdirSync(runtime, { recursive: true });
process.env.WRANGLER_SEND_METRICS = 'false';
process.env.WRANGLER_WRITE_LOGS = 'false';
process.env.WRANGLER_LOG_PATH = path.join(runtime, 'logs');
process.env.WRANGLER_REGISTRY_PATH = path.join(runtime, 'dev-registry');
const [command, ...args] = process.argv.slice(2);
const wrangler = 'node_modules/wrangler/bin/wrangler.js';
function run(script, params) {
  const result = spawnSync(process.execPath, [script, ...params], { stdio: 'inherit' });
  if (result.error) throw result.error;
  if (result.status !== 0) process.exit(result.status ?? 1);
}
if (command === 'dev' || command === 'start') {
  run(wrangler, ['d1','execute','DB','--local','--config','wrangler.local.json','--persist-to','.wrangler/state','--file','data/club.sql']);
}
if (command === 'dev') run('node_modules/vinext/dist/cli.js', ['dev','--port','5173', ...args]);
else if (command === 'build') {
  run('node_modules/vinext/dist/cli.js', ['build', ...args]);
  const config = JSON.parse(readFileSync('dist/server/wrangler.json', 'utf8'));
  delete config.account_id;
  delete config.routes;
  config.workers_dev = false;
  config.preview_urls = false;
  writeFileSync('dist/server/wrangler.local.json', JSON.stringify(config, null, 2));
} else if (command === 'start') run(wrangler,['dev','--config','dist/server/wrangler.local.json','--local','--persist-to','.wrangler/state','--ip','127.0.0.1',...(args.includes('--port') ? [] : ['--port','5173']),'--inspector-port','0', ...args]);
else throw new Error('Expected dev, build or start');

