import pg from 'pg';
import bcrypt from 'bcrypt';

const db = new pg.Pool({ connectionString: process.env.DATABASE_URL });
const hash = await bcrypt.hash('123456', 10);
await db.query(
  "INSERT INTO users (role, name, username, password_hash) VALUES ('admin', 'Admin', 'admin', $1)",
  [hash]
);
console.log('Admin added');
await db.end();