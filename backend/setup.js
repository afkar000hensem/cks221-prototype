import fs from 'fs';
import pg from 'pg';

const db = new pg.Pool({ connectionString: process.env.DATABASE_URL });
await db.query(fs.readFileSync(process.argv[2], 'utf8'));
console.log('Tables created');
await db.end();