// Admin-only routes: edit/delete users, classes and content
import bcrypt from 'bcrypt';

export function manageRoutes(app, db, requireRole) {
  // Adds the admin check and turns database errors into clear messages
  const route = (method, path, handler) =>
    app[method](path, requireRole('admin'), async (req, res) => {
      try {
        await handler(req, res);
      } catch (err) {
        if (err.code === '23503') return res.status(409).json({ error: 'Cannot delete: it still has classes or results' });
        if (err.code === '23505') return res.status(409).json({ error: 'That already exists' });
        if (err.code === '22P02') return res.status(400).json({ error: 'Invalid id' });
        console.error(err);
        res.status(500).json({ error: 'Something went wrong' });
      }
    });
  const fail = (res, error, status = 400) => res.status(status).json({ error });
  const done = (res, result) => (result.rowCount ? res.json({ ok: true }) : fail(res, 'Not found', 404));
  const hasRole = async (id, role) =>
    (await db.query('SELECT 1 FROM users WHERE id = $1 AND role = $2', [id, role])).rowCount > 0;

  // ---------- Users ----------
  route('put', '/api/admin/users/:id', async (req, res) => {
    const { name, password } = req.body ?? {};
    if (!name && !password) return fail(res, 'Nothing to change');
    if (password && password.length < 8) return fail(res, 'Password needs 8+ characters');
    const hash = password ? await bcrypt.hash(password, 10) : null;
    // A password is never set on a child account
    done(res, await db.query(
      `UPDATE users SET name = COALESCE($2, name),
         password_hash = CASE WHEN role = 'child' THEN NULL ELSE COALESCE($3, password_hash) END
       WHERE id = $1`, [req.params.id, name || null, hash]));
  });

  route('delete', '/api/admin/users/:id', async (req, res) => {
    if (req.params.id === req.user.sub) return fail(res, 'You cannot delete yourself');
    done(res, await db.query('DELETE FROM users WHERE id = $1', [req.params.id]));
  });

  // ---------- Classes ----------
  route('get', '/api/admin/classes', async (req, res) => {
    const { rows } = await db.query(
      `SELECT c.id, c.name, c.teacher_id, t.name AS teacher,
         COALESCE(json_agg(json_build_object('id', u.id, 'name', u.name) ORDER BY u.name)
                  FILTER (WHERE u.id IS NOT NULL), '[]') AS students
       FROM classes c
       JOIN users t ON t.id = c.teacher_id
       LEFT JOIN class_students s ON s.class_id = c.id
       LEFT JOIN users u ON u.id = s.child_id
       GROUP BY c.id, t.name ORDER BY c.name`);
    res.json(rows);
  });

  route('post', '/api/admin/classes', async (req, res) => {
    const { name, teacherId } = req.body ?? {};
    if (!name || !teacherId || !(await hasRole(teacherId, 'teacher'))) return fail(res, 'Give a class name and a teacher');
    await db.query('INSERT INTO classes (name, teacher_id) VALUES ($1, $2)', [name, teacherId]);
    res.status(201).json({ ok: true });
  });

  route('put', '/api/admin/classes/:id', async (req, res) => {
    const { name } = req.body ?? {};
    if (!name) return fail(res, 'Name is required');
    done(res, await db.query('UPDATE classes SET name = $2 WHERE id = $1', [req.params.id, name]));
  });

  route('delete', '/api/admin/classes/:id', async (req, res) => {
    done(res, await db.query('DELETE FROM classes WHERE id = $1', [req.params.id]));
  });

  route('post', '/api/admin/classes/:id/students', async (req, res) => {
    const { childId } = req.body ?? {};
    if (!childId || !(await hasRole(childId, 'child'))) return fail(res, 'Choose a child');
    await db.query('INSERT INTO class_students (class_id, child_id) VALUES ($1, $2)', [req.params.id, childId]);
    res.status(201).json({ ok: true });
  });

  route('delete', '/api/admin/classes/:id/students/:childId', async (req, res) => {
    done(res, await db.query('DELETE FROM class_students WHERE class_id = $1 AND child_id = $2',
      [req.params.id, req.params.childId]));
  });

  // ---------- Content ----------
  const checkQuestion = ({ prompt, options, answer } = {}) =>
    prompt && Array.isArray(options) && options.length >= 2 && options.includes(answer);
  const BAD_QUESTION = 'Give a question, 2+ options, and an answer that is one of them';

  route('get', '/api/admin/content', async (req, res) => {
    const activities = await db.query('SELECT id, title FROM activities ORDER BY title');
    const questions = await db.query(
      `SELECT c.id, a.title AS activity, c.language, c.prompt, c.options,
              c.correct_answer AS answer, c.category AS "errorType"
       FROM activity_content c JOIN activities a ON a.id = c.activity_id
       ORDER BY a.title, c.created_at`);
    res.json({ activities: activities.rows, questions: questions.rows });
  });

  route('post', '/api/admin/content', async (req, res) => {
    const { activityId, language = 'en', prompt, options, answer, errorType } = req.body ?? {};
    if (!activityId || !checkQuestion(req.body)) return fail(res, BAD_QUESTION);
    await db.query(
      `INSERT INTO activity_content
         (activity_id, question_key, language, category, question_type, prompt, options, correct_answer)
       VALUES ($1, gen_random_uuid()::text, $2, $3, 'multiple_choice', $4, $5, $6)`,
      [activityId, language, errorType || null, prompt, JSON.stringify(options), JSON.stringify(answer)]);
    res.status(201).json({ ok: true });
  });

  route('put', '/api/admin/content/:id', async (req, res) => {
    if (!checkQuestion(req.body)) return fail(res, BAD_QUESTION);
    const { prompt, options, answer } = req.body;
    done(res, await db.query(
      'UPDATE activity_content SET prompt = $2, options = $3, correct_answer = $4 WHERE id = $1',
      [req.params.id, prompt, JSON.stringify(options), JSON.stringify(answer)]));
  });

  route('delete', '/api/admin/content/:id', async (req, res) => {
    done(res, await db.query('DELETE FROM activity_content WHERE id = $1', [req.params.id]));
  });
}