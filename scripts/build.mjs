import { readdir, mkdir, copyFile, writeFile } from 'node:fs/promises';
import { join, relative } from 'node:path';
const files = [];
async function copyTree(directory) {
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    if (entry.name.startsWith('.')) continue;
    const source = join(directory, entry.name);
    if (entry.isDirectory()) await copyTree(source);
    else {
      if (!/\.(css|js|svg|png|jpe?g|gif|webp|ico|mp4|webm|woff2?)$/i.test(entry.name)) continue;
      const destination = join('dist', source);
      await mkdir(join(destination, '..'), { recursive: true });
      await copyFile(source, destination);
      files.push(source.replaceAll('\\', '/'));
    }
  }
}
await copyTree('assets');
await copyTree('uploads');
await mkdir('dist/admin', { recursive: true });
for (const file of ['admin.css', 'admin.js']) await copyFile('admin/' + file, 'dist/admin/' + file);
await mkdir('src/generated', { recursive: true });
await writeFile('src/generated/assets.json', JSON.stringify(files.sort(), null, 2) + '\n');
// Never copy PHP, data/, credentials, messages, backups, or development files.
await writeFile('dist/_headers', '/*\n  X-Content-Type-Options: nosniff\n  Referrer-Policy: strict-origin-when-cross-origin\n');
console.log(`Prepared ${files.length + 2} existing assets without changing their bytes.`);
