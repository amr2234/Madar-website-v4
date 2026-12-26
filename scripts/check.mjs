import { readdir } from 'node:fs/promises';
import { spawnSync } from 'node:child_process';
async function check(directory) {
  for (const file of await readdir(directory, { withFileTypes: true })) {
    const path = directory + '/' + file.name;
    if (file.isDirectory()) await check(path);
    else if (/\.(mjs|js)$/.test(path)) {
      const result = spawnSync(process.execPath, ['--check', path], { encoding: 'utf8' });
      if (result.status) { process.stderr.write(result.stderr); process.exitCode = 1; }
    }
  }
}
for (const path of ['src','scripts','tests']) await check(path);
