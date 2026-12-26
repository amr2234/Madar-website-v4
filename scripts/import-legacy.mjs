// One-time extraction of visual constants from the preserved PHP application.
import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { createHash } from 'node:crypto';
const read = path => readFile(new URL('../' + path, import.meta.url), 'utf8');
function pairs(source) {
  return Object.fromEntries([...source.matchAll(/'([^']+)'\s*=>\s*'((?:\\.|[^'\\])*)'/g)]
    .map(([, key, value]) => [key, value.replace(/\\'/g, "'").replace(/\\\\/g, '\\')]));
}
await mkdir('src/render', { recursive: true });
await mkdir('src/admin', { recursive: true });
await mkdir('tests/fixtures', { recursive: true });
await writeFile('src/render/icons.json', JSON.stringify(pairs(await read('includes/icons.php')), null, 2) + '\n');
const admin = await read('admin/index.php');
for (const name of ['LABELS', 'ICON_CHOICES']) {
  const block = admin.match(new RegExp('const ' + name + ' = \\[([\\s\\S]*?)\\];'))[1];
  await writeFile('src/admin/' + name.toLowerCase() + '.json', JSON.stringify(pairs(block), null, 2) + '\n');
}
const paths = ['assets/css/style.css','assets/js/site.js','assets/js/hero-anim.js','admin/admin.css','admin/admin.js'];
const hashes = {};
for (const path of paths) hashes[path] = createHash('sha256').update(await readFile(path)).digest('hex');
await writeFile('tests/fixtures/design-hashes.json', JSON.stringify(hashes, null, 2) + '\n');
console.log('Imported icons, labels, and original design fingerprints.');
