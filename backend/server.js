// Placeholder from Person 1.
// Person 2 will develop the actual backend.

import express from 'express';
import pg from 'pg';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';

const app = express();
const db = new pg.Pool({ connectionString: process.env.DATABASE_URL });

app.get('/api/health', (req, res) => {
    res.json({ ok: true });
});

app.use(express.json());
app.post('/api/auth/picture-login', async (req, res) => {
  const { childId, pictures } = req.body ?? {};
  if (!childId || !Array.isArray(pictures)) return res.status(400).json({ error: 'Missing details' });

  const { rows } = await db.query("SELECT * FROM users WHERE id = $1 AND role = 'child'", [childId]);
  const child = rows[0];
  if (!child || !(await bcrypt.compare(pictures.join(','), child.picture_sequence_hash))) {
    return res.status(401).json({ error: 'Wrong pictures' });
  }
  const token = jwt.sign({ sub: child.id, role: child.role }, process.env.JWT_SECRET, { expiresIn: '2h' });
  res.json({ token, name: child.name, role: child.role });
});

function requireRole(role) {
  return (req, res, next) => {
    try {
      req.user = jwt.verify(req.headers.authorization?.split(' ')[1], process.env.JWT_SECRET);
    } catch {
      return res.status(401).json({ error: 'Please log in' });
    }
    if (req.user.role !== role) return res.status(403).json({ error: 'Access denied' });
    next();
  };
}

app.get('/api/teacher/classes', requireRole('teacher'), async (req, res) => {
  const { rows } = await db.query('SELECT id, name FROM classes WHERE teacher_id = $1', [req.user.sub]);
  res.json(rows);
});

app.post('/api/auth/login', async (req, res) => {
  const { username, password } = req.body ?? {};
  if (!username || !password) return res.status(400).json({ error: 'Missing details' });

  const { rows } = await db.query('SELECT * FROM users WHERE username = $1', [username]);
  const user = rows[0];
  if (!user || !(await bcrypt.compare(password, user.password_hash))) {
    return res.status(401).json({ error: 'Wrong username or password' });
  }
  const token = jwt.sign({ sub: user.id, role: user.role }, process.env.JWT_SECRET, { expiresIn: '2h' });
  res.json({ token, name: user.name, role: user.role });
});

app.post('/api/results', requireRole('child'), async (req, res) => {
  if (!Array.isArray(req.body)) return res.status(400).json({ error: 'Expected a list' });

  const client = await db.connect();
  try {
    await client.query('BEGIN');
    for (const item of req.body) {
      if (!Array.isArray(item?.answers)) continue;
      const { rows: questions } = await client.query(
        `SELECT c.id, c.activity_id, c.prompt, c.category, c.correct_answer
         FROM activity_content c JOIN activities a ON a.id = c.activity_id
         WHERE a.title = $1 AND c.language = 'en'`, [item.activity]);
      if (questions.length === 0) continue;

      // The server marks the answers itself, so a score cannot be faked
      const marked = questions.flatMap((q) => {
        const answer = item.answers.find((x) => x?.prompt === q.prompt);
        return answer ? [{ q, chosen: answer.chosen, correct: answer.chosen === q.correct_answer }] : [];
      });
      const right = marked.filter((m) => m.correct).length;

      const { rows } = await client.query(
        `INSERT INTO activity_attempts
           (child_id, activity_id, client_submission_id, score, stars, status, completed_at, received_at)
         VALUES ($1, $2, $3, $4, $5, 'completed', $6, now())
         ON CONFLICT (client_submission_id) DO NOTHING RETURNING id`,
        [req.user.sub, questions[0].activity_id, item.id,
         (100 * right) / questions.length, Math.round((5 * right) / questions.length), item.time]);
      if (!rows[0]) continue; // already saved earlier

      for (const m of marked) {
        await client.query(
          `INSERT INTO attempt_answers
             (attempt_id, activity_id, content_id, submitted_answer, is_correct, error_type)
           VALUES ($1, $2, $3, $4, $5, $6)`,
          [rows[0].id, m.q.activity_id, m.q.id, JSON.stringify(m.chosen), m.correct,
           m.correct ? null : m.q.category]);
      }
    }
    await client.query('COMMIT');
    res.json({ ok: true });
  } catch (err) {
    await client.query('ROLLBACK');
    console.error(err);
    res.status(500).json({ error: 'Could not save results' });
  } finally {
    client.release();
  }
});

app.listen(3000, () => {
    console.log('API on http://localhost:3000');
});