// Placeholder from Person 1.
// Person 2 will develop the actual backend.

import express from 'express';

const app = express();

app.get('/api/health', (req, res) => {
    res.json({ ok: true });
});

app.listen(3000, () => {
    console.log('API on http://localhost:3000');
});