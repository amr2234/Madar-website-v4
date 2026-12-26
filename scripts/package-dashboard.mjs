import {mkdir,copyFile,readdir,lstat} from 'node:fs/promises';
import {join} from 'node:path';
const destination='release/github-upload';
await mkdir(destination,{recursive:true});
async function copy(source) {
  const entry=await lstat(source);
  if(entry.isSymbolicLink()) throw new Error('Unexpected symlink in upload package.');
  if(entry.isDirectory()) {
    for(const child of await readdir(source)) if(!child.startsWith('.')) await copy(join(source,child));
  } else {
    await mkdir(join(destination,source,'..'),{recursive:true});
    await copyFile(source,join(destination,source));
  }
}
for(const source of ['src','assets','uploads']) await copy(source);
for(const source of [
  'package.json','package-lock.json','wrangler.jsonc','.nvmrc','.gitignore','README.md',
  'data/content.json','admin/admin.css','admin/admin.js','migrations/0001_initial.sql',
  'scripts/build.mjs','scripts/check.mjs','scripts/run.mjs',
  'tests/render.test.mjs','tests/worker.test.mjs','tests/diagnostics.test.mjs','tests/fixtures/design-hashes.json',
  'docs/deployment-dashboard.md','docs/deployment.md','docs/implementation.md',
]) await copy(source);
console.log('Prepared a source upload snapshot in '+destination+'.');
