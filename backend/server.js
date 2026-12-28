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