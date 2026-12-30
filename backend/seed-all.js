// Adds all sample data. Safe to run more than once.
import fs from 'fs';
import crypto from 'crypto';
import pg from 'pg';
import bcrypt from 'bcrypt';

const password = process.env.SEED_PASSWORD;
if (!password || password.length < 8) throw new Error('Add SEED_PASSWORD (8+ characters) to .env');

const db = new pg.Pool({ connectionString: process.env.DATABASE_URL });
const hash = (text) => bcrypt.hash(text, 10);
const one = async (sql, values) => (await db.query(sql, values)).rows[0];

// ----- Teachers and admin -----
for (const [role, name, username] of [
  ['admin', 'Zara', 'admin'], ['teacher', 'Aina', 'aina'], ['teacher', 'Farid', 'farid'],
]) {
  await db.query(
    `INSERT INTO users (role, name, username, password_hash) VALUES ($1, $2, $3, $4)
     ON CONFLICT (username) DO NOTHING`, [role, name, username, await hash(password)]);
}

// ----- Children and their picture passwords -----
const children = {};
for (const [name, pictures] of [
  ['Adam', 'cat,sun,ball'], ['Mira', 'dog,star,fish'], ['Haziq', 'fish,ball,cat'],
  ['Sofia', 'star,sun,dog'], ['Danial', 'ball,cat,star'],
]) {
  const found = await one("SELECT id FROM users WHERE role = 'child' AND name = $1", [name]);
  children[name] = (found ?? await one(
    "INSERT INTO users (role, name, picture_sequence_hash) VALUES ('child', $1, $2) RETURNING id",
    [name, await hash(pictures)])).id;
}

// ----- Classes -----
for (const [className, username, names] of [
  ['Class A', 'aina', ['Adam', 'Mira', 'Haziq']], ['Class B', 'farid', ['Sofia', 'Danial']],
]) {
  const teacher = await one('SELECT id FROM users WHERE username = $1', [username]);
  const found = await one('SELECT id FROM classes WHERE name = $1 AND teacher_id = $2', [className, teacher.id]);
  const room = found ?? await one(
    'INSERT INTO classes (name, teacher_id) VALUES ($1, $2) RETURNING id', [className, teacher.id]);
  for (const name of names) {
    await db.query('INSERT INTO class_students (class_id, child_id) VALUES ($1, $2) ON CONFLICT DO NOTHING',
      [room.id, children[name]]);
  }
}

// ----- Activities and questions, read from the frontend files -----
const folder = new URL('../frontend/src/activities/modules/', import.meta.url);
for (const file of fs.readdirSync(folder).filter((f) => f.endsWith('.js'))) {
  const { default: a } = await import(new URL(file, folder));
  const activity = await one('SELECT id FROM activities WHERE title = $1', [a.id])
    ?? await one("INSERT INTO activities (title, status) VALUES ($1, 'published') RETURNING id", [a.id]);
  for (const [i, q] of a.questions.entries()) {
    await db.query(
      `INSERT INTO activity_content
         (activity_id, question_key, language, category, question_type, prompt, options, correct_answer)
       VALUES ($1, $2, 'en', $3, 'multiple_choice', $4, $5, $6)
       ON CONFLICT (activity_id, question_key, language) DO NOTHING`,
      [activity.id, `q${i + 1}`, q.errorType, q.prompt, JSON.stringify(q.options), JSON.stringify(q.answer)]);
  }
}

// ----- Made-up results, so the dashboard has something to show -----
// The same name always gives the same id, which stops duplicates
const fixedId = (text) => {
  const h = crypto.createHash('md5').update(text).digest('hex');
  return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`;
};
let n = 0;
for (const name of Object.keys(children)) {
  for (const title of ['phonics', 'quiz']) {
    const questions = (await db.query(
      `SELECT c.id, c.activity_id, c.category, c.options, c.correct_answer
       FROM activity_content c JOIN activities a ON a.id = c.activity_id
       WHERE a.title = $1 AND c.language = 'en' ORDER BY c.question_key`, [title])).rows;
    if (questions.length === 0) continue;
    n += 1;
    const marked = questions.map((q, i) => {
      const correct = (i + n) % 3 !== 0;
      return { q, correct, chosen: correct ? q.correct_answer : q.options.find((o) => o !== q.correct_answer) };
    });
    const right = marked.filter((m) => m.correct).length;
    const attempt = await one(
      `INSERT INTO activity_attempts
         (child_id, activity_id, client_submission_id, score, stars, status, completed_at, received_at)
       VALUES ($1, $2, $3, $4, $5, 'completed', now(), now())
       ON CONFLICT (client_submission_id) DO NOTHING RETURNING id`,
      [children[name], questions[0].activity_id, fixedId(`${name}-${title}`),
       (100 * right) / marked.length, Math.round((5 * right) / marked.length)]);
    if (!attempt) continue;
    for (const m of marked) {
      await db.query(
        `INSERT INTO attempt_answers
           (attempt_id, activity_id, content_id, submitted_answer, is_correct, error_type)
         VALUES ($1, $2, $3, $4, $5, $6)`,
        [attempt.id, m.q.activity_id, m.q.id, JSON.stringify(m.chosen), m.correct,
         m.correct ? null : m.q.category]);
    }
  }
}

for (const table of ['users', 'classes', 'class_students', 'activities', 'activity_content',
  'activity_attempts', 'attempt_answers']) {
  console.log(table, (await one(`SELECT count(*) FROM ${table}`)).count);
}
await db.end();