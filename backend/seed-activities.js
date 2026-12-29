import fs from 'fs';
import pg from 'pg';

const db = new pg.Pool({ connectionString: process.env.DATABASE_URL });
const folder = new URL('../frontend/src/activities/modules/', import.meta.url);

for (const file of fs.readdirSync(folder).filter((f) => f.endsWith('.js'))) {
  const { default: a } = await import(new URL(file, folder));
  // The short name (e.g. "quiz") is stored as the title
  let { rows } = await db.query('SELECT id FROM activities WHERE title = $1', [a.id]);
  if (!rows[0]) {
    ({ rows } = await db.query(
      "INSERT INTO activities (title, status) VALUES ($1, 'published') RETURNING id", [a.id]));
  }
  for (const [i, q] of a.questions.entries()) {
    await db.query(
      `INSERT INTO activity_content
         (activity_id, question_key, language, category, question_type, prompt, options, correct_answer)
       VALUES ($1, $2, 'en', $3, 'multiple_choice', $4, $5, $6)
       ON CONFLICT (activity_id, question_key, language) DO NOTHING`,
      [rows[0].id, `q${i + 1}`, q.errorType, q.prompt, JSON.stringify(q.options), JSON.stringify(q.answer)]);
  }
  console.log('Added', a.id);
}
await db.end();