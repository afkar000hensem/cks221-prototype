import pg from 'pg';
import bcrypt from 'bcrypt';

const db = new pg.Pool({ connectionString: process.env.DATABASE_URL });
const hash = await bcrypt.hash('cat,sun,ball', 10);
const { rows } = await db.query(
  "INSERT INTO users (role, name, picture_sequence_hash) VALUES ('child', 'Adam', $1) RETURNING id",
  [hash]
);
console.log('Child id:', rows[0].id);
await db.end();