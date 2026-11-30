import { DatabaseSync } from 'node:sqlite';
import { mkdirSync, writeFileSync } from 'node:fs';

// Exportación del catálogo existente; nunca borra tablas o filas del destino.
const db = new DatabaseSync('prisma/dev.db', { readOnly: true });
const quote = (v) => v === null ? 'NULL' : typeof v === 'number' ? String(v) : `'${String(v).replaceAll("'", "''")}'`;
const statements = [];
for (const name of ['Category', 'Product']) {
  const { sql } = db.prepare('SELECT sql FROM sqlite_master WHERE name = ?').get(name);
  statements.push(sql.replace('CREATE TABLE', 'CREATE TABLE IF NOT EXISTS') + ';');
  for (const row of db.prepare(`SELECT * FROM "${name}"`).all()) {
    // Prisma D1 escribe fechas ISO, mientras la base original usa milisegundos.
    for (const key of ['createdAt', 'updatedAt']) {
      if (typeof row[key] === 'number') row[key] = new Date(row[key]).toISOString();
    }
    statements.push(`INSERT OR IGNORE INTO "${name}" (${Object.keys(row).map(k => `"${k}"`).join(',')}) VALUES (${Object.values(row).map(quote).join(',')});`);
  }
}
for (const { sql } of db.prepare("SELECT sql FROM sqlite_master WHERE type='index' AND sql IS NOT NULL").all()) {
  statements.push(sql.replace('CREATE UNIQUE INDEX', 'CREATE UNIQUE INDEX IF NOT EXISTS').replace('CREATE INDEX ', 'CREATE INDEX IF NOT EXISTS ') + ';');
}
mkdirSync('cloudflare', { recursive: true });
writeFileSync('cloudflare/catalog.sql', statements.join('\n'));
db.close();
console.log('Catálogo exportado a cloudflare/catalog.sql');
