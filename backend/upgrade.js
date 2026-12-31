// Run once after seed-all.js. Safe to run again.
// Adds the columns for read-aloud text and audiobook stories, then fills them in.
import fs from 'fs';
import pg from 'pg';

const db = new pg.Pool({ connectionString: process.env.DATABASE_URL });
await db.query(`ALTER TABLE activity_content
  ADD COLUMN IF NOT EXISTS speak TEXT,
  ADD COLUMN IF NOT EXISTS passage TEXT,
  ADD COLUMN IF NOT EXISTS deleted BOOLEAN NOT NULL DEFAULT FALSE`);

const folder = new URL('../frontend/src/activities/modules/', import.meta.url);
for (const file of fs.readdirSync(folder).filter((f) => f.endsWith('.js'))) {
  const { default: a } = await import(new URL(file, folder));
  for (const q of a.questions) {
    await db.query(
      `UPDATE activity_content c SET speak = COALESCE(c.speak, $3), passage = COALESCE(c.passage, $4)
       FROM activities a WHERE a.id = c.activity_id AND a.title = $1 AND c.prompt = $2`,
      [a.id, q.prompt, q.speak ?? null, q.passage ?? null]);
  }
}
console.log('Database upgraded');
await db.end();