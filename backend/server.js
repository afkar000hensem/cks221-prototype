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

app.listen(3000, () => {
    console.log('API on http://localhost:3000');
});