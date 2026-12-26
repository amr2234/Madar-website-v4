import { existsSync,readdirSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { resolve } from 'node:path';
// This workspace has a local Node 22 because the system installation is Node 20.
// Other machines can use their own supported Node installation.
const local=resolve('.tools/node/node_modules/node/bin',process.platform==='win32' ? 'node.exe' : 'node');
const executable=existsSync(local) ? local : process.execPath;
const [command,...args]=process.argv.slice(2);
const scripts={wrangler:['node_modules/wrangler/bin/wrangler.js'],test:['--test',...readdirSync('tests').filter(name=>name.endsWith('.test.mjs')).map(name=>'tests/'+name)],check:['scripts/check.mjs']};
if(!scripts[command]) throw new Error('Unknown project command.');
const result=spawnSync(executable,[...scripts[command],...args],{stdio:'inherit',env:{...process.env,WRANGLER_SEND_METRICS:'false'}});
if(result.error) {console.error(result.error.message);process.exit(1);}
process.exit(result.status ?? 1);
