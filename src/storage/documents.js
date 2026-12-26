import initialContent from '../../data/content.json' with { type: 'json' };

export async function getDocument(db, id = 'content', fallback = initialContent) {
  const row = await db.prepare('SELECT body, revision FROM documents WHERE id = ?').bind(id).first();
  return row ? { body:JSON.parse(row.body), revision:row.revision } : { body:structuredClone(fallback), revision:0 };
}

export async function saveContent(db, content, expectedRevision) {
  const current = await getDocument(db);
  if (current.revision !== expectedRevision) throw new Error('تم تعديل المحتوى في نافذة أخرى. أعد تحميل الصفحة قبل الحفظ.');
  // Conditional backup and compare-and-swap run in one D1 transaction.
  const backupId = crypto.randomUUID();
  const statements = current.revision === 0 ? [
    db.prepare("INSERT OR IGNORE INTO documents(id,body,revision) VALUES ('content',?,1)").bind(JSON.stringify(content)),
  ] : [
    db.prepare("INSERT INTO backups(id,body) SELECT ?,body FROM documents WHERE id='content' AND revision=?").bind(backupId,expectedRevision),
    db.prepare("UPDATE documents SET body=?,revision=revision+1,updated_at=unixepoch() WHERE id='content' AND revision=?").bind(JSON.stringify(content),expectedRevision),
  ];
  if (!current.revision) statements.push(db.prepare('INSERT INTO backups(id,body) SELECT ?,? WHERE changes()=1').bind(backupId,JSON.stringify(current.body)));
  const results = await db.batch(statements);
  const saved = results[current.revision ? 1 : 0];
  if (!saved.meta.changes) throw new Error('تعارض في الحفظ. أعد تحميل الصفحة.');
  await db.prepare('DELETE FROM backups WHERE id NOT IN (SELECT id FROM backups ORDER BY created_at DESC, rowid DESC LIMIT 30)').run();
}

export async function saveDocument(db,id,body) {
  return db.prepare('INSERT INTO documents(id,body) VALUES (?,?) ON CONFLICT(id) DO UPDATE SET body=excluded.body,revision=documents.revision+1,updated_at=unixepoch()').bind(id,JSON.stringify(body)).run();
}

export async function listMessages(db) {
  const {results} = await db.prepare('SELECT * FROM messages ORDER BY created_at DESC, rowid DESC LIMIT 500').all();
  return results.map(row=>({...JSON.parse(row.body),id:row.id,time:row.created_at,read:!!row.is_read}));
}
