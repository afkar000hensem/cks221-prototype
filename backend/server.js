// Placeholder from Person 1.
// Person 2 will develop the actual backend.

import { manageRoutes } from './manage.js';
import express from 'express';
import pg from 'pg';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import { rateLimit } from 'express-rate-limit';

const app = express();
const db = new pg.Pool({ connectionString: process.env.DATABASE_URL });

app.get('/api/health', (req, res) => {
    res.json({ ok: true });
});

app.use(express.json());

const loginLimit = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  skipSuccessfulRequests: true,
  message: { error: 'Too many attempts. Try again later.' },
});

app.post('/api/auth/picture-login', loginLimit, async (req, res) => {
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

function requireRole(...roles) {
  return (req, res, next) => {
    try {
      req.user = jwt.verify(req.headers.authorization?.split(' ')[1], process.env.JWT_SECRET);
    } catch {
      return res.status(401).json({ error: 'Please log in' });
    }
    if (!roles.includes(req.user.role)) return res.status(403).json({ error: 'Access denied' });
    next();
  };
}

app.get('/api/teacher/classes', requireRole('teacher'), async (req, res) => {
  const { rows } = await db.query('SELECT id, name FROM classes WHERE teacher_id = $1', [req.user.sub]);
  res.json(rows);
});

app.post('/api/auth/login', loginLimit, async (req, res) => {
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
      if (marked.length === 0) continue;
      const { rows } = await client.query(
        `INSERT INTO activity_attempts
           (child_id, activity_id, client_submission_id, score, stars, status, completed_at, received_at)
         VALUES ($1, $2, $3, $4, $5, 'completed', $6, now())
         ON CONFLICT (client_submission_id) DO NOTHING RETURNING id`,
        [req.user.sub, questions[0].activity_id, item.id,
         (100 * right) / marked.length, Math.round((5 * right) / marked.length), item.time]);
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

app.get('/api/teacher/results', requireRole('teacher'), async (req, res) => {
  const { rows } = await db.query(
    `SELECT u.name AS child, a.title AS activity, t.score, t.stars, t.completed_at
     FROM activity_attempts t
     JOIN users u ON u.id = t.child_id
     JOIN activities a ON a.id = t.activity_id
     JOIN class_students s ON s.child_id = t.child_id
     JOIN classes c ON c.id = s.class_id
     WHERE c.teacher_id = $1
     ORDER BY t.completed_at DESC`,
    [req.user.sub]
  );
  res.json(rows);
});

app.get('/api/admin/users', requireRole('admin'), async (req, res) => {
  // Never send the password or picture hashes back
  const { rows } = await db.query('SELECT id, name, role, username, created_at FROM users ORDER BY role, name');
  res.json(rows);
});

app.post('/api/admin/users', requireRole('admin'), async (req, res) => {
  const { role, name, username, password, pictures } = req.body ?? {};
  const isChild = role === 'child';

  if (!['child', 'teacher', 'admin'].includes(role) || !name) {
    return res.status(400).json({ error: 'Name and a valid role are required' });
  }
  if (isChild && (!Array.isArray(pictures) || pictures.length !== 3)) {
    return res.status(400).json({ error: 'A child needs 3 pictures' });
  }
  if (!isChild && (!username || !password || password.length < 8)) {
    return res.status(400).json({ error: 'Username and a password of 8+ characters are required' });
  }

  const hash = await bcrypt.hash(isChild ? pictures.join(',') : password, 10);
  try {
    const { rows } = await db.query(
      `INSERT INTO users (role, name, username, password_hash, picture_sequence_hash)
       VALUES ($1, $2, $3, $4, $5) RETURNING id, name, role`,
      [role, name, isChild ? null : username, isChild ? null : hash, isChild ? hash : null]
    );
    res.status(201).json(rows[0]);
  } catch (err) {
    if (err.code === '23505') return res.status(409).json({ error: 'Username already taken' });
    throw err;
  }
});

app.get('/api/reports', requireRole('teacher'), async (req, res) => {
  const inClass = `SELECT s.child_id FROM class_students s
                   JOIN classes c ON c.id = s.class_id WHERE c.teacher_id = $1`;

  const children = await db.query(
    `SELECT id, name FROM users WHERE id IN (${inClass}) ORDER BY name`, [req.user.sub]);

  const results = await db.query(
    `SELECT x.id, t.child_id AS child, a.title AS activity,
            x.is_correct::int AS score, x.is_correct::int AS stars,
            x.error_type AS "errorType", t.completed_at AS time
     FROM attempt_answers x
     JOIN activity_attempts t ON t.id = x.attempt_id
     JOIN activities a ON a.id = t.activity_id
     WHERE t.child_id IN (${inClass})`, [req.user.sub]);

  res.json({ children: children.rows, results: results.rows });
});

app.get('/api/auth/children', async (req, res) => {
  const { rows } = await db.query("SELECT id, name FROM users WHERE role = 'child' ORDER BY name");
  res.json(rows);
});

// The questions children play. Public, so the activities work right after login
app.get('/api/activities/:name', async (req, res) => {
  const { rows } = await db.query(
    `SELECT c.prompt, c.options, c.correct_answer AS answer, c.category AS "errorType",
            COALESCE(c.speak, c.prompt) AS speak, c.passage, a.title AS activity
     FROM activity_content c JOIN activities a ON a.id = c.activity_id
     WHERE a.title = $1 AND c.language = 'en' AND a.status = 'published'
     ORDER BY c.created_at, c.question_key`, [req.params.name]);
  if (rows.length === 0) return res.status(404).json({ error: 'No questions' });
  res.json(rows);
});

manageRoutes(app, db, requireRole);

app.listen(3000, () => {
    console.log('API on http://localhost:3000');
});