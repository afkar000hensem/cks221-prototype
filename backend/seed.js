import pg from 'pg';
import bcrypt from 'bcrypt';

const db = new pg.Pool({ connectionString: process.env.DATABASE_URL });
const hash = await bcrypt.hash('Teacher123!', 10);
await db.query(
  "INSERT INTO users (role, name, username, password_hash) VALUES ('teacher', 'Aina', 'aina', $1)",
  [hash]
);
console.log('Teacher added');
await db.end();