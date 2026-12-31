// Management routes. Admins manage everything; teachers manage their own classes and the questions
import bcrypt from 'bcrypt';

export function manageRoutes(app, db, requireRole) {
  // Adds the role check and turns database errors into clear messages
  const route = (method, path, handler, roles = ['admin']) =>
    app[method](path, requireRole(...roles), async (req, res) => {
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

  // ---------- A teacher's own classes ----------
  const TEACHER = ['teacher'];
  const ownsClass = async (classId, teacherId) =>
    (await db.query('SELECT 1 FROM classes WHERE id = $1 AND teacher_id = $2', [classId, teacherId])).rowCount > 0;

  route('get', '/api/teacher/my-classes', async (req, res) => {
    const classes = await db.query(
      `SELECT c.id, c.name,
         COALESCE(json_agg(json_build_object('id', u.id, 'name', u.name) ORDER BY u.name)
                  FILTER (WHERE u.id IS NOT NULL), '[]') AS students
       FROM classes c
       LEFT JOIN class_students s ON s.class_id = c.id
       LEFT JOIN users u ON u.id = s.child_id
       WHERE c.teacher_id = $1
       GROUP BY c.id ORDER BY c.name`, [req.user.sub]);
    // Only children with no class, so one teacher cannot take another's pupils
    const free = await db.query(
      `SELECT id, name FROM users u WHERE role = 'child'
       AND NOT EXISTS (SELECT 1 FROM class_students s WHERE s.child_id = u.id) ORDER BY name`);
    res.json({ classes: classes.rows, unassigned: free.rows });
  }, TEACHER);

  route('post', '/api/teacher/classes/:id/students', async (req, res) => {
    if (!(await ownsClass(req.params.id, req.user.sub))) return fail(res, 'Access denied', 403);
    let { childId, name, pictures } = req.body ?? {};

    if (childId) {
      const free = await db.query(
        `SELECT 1 FROM users u WHERE id = $1 AND role = 'child'
         AND NOT EXISTS (SELECT 1 FROM class_students s WHERE s.child_id = u.id)`, [childId]);
      if (!free.rowCount) return fail(res, 'Choose a child who has no class');
    } else {
      if (!name || !Array.isArray(pictures) || pictures.length !== 3) return fail(res, 'A child needs 3 pictures');
      const hash = await bcrypt.hash(pictures.join(','), 10);
      const { rows } = await db.query(
        "INSERT INTO users (role, name, picture_sequence_hash) VALUES ('child', $1, $2) RETURNING id", [name, hash]);
      childId = rows[0].id;
    }
    await db.query('INSERT INTO class_students (class_id, child_id) VALUES ($1, $2)', [req.params.id, childId]);
    res.status(201).json({ ok: true });
  }, TEACHER);

  // Removes the child from the class. The account and results are kept
  route('delete', '/api/teacher/classes/:id/students/:childId', async (req, res) => {
    if (!(await ownsClass(req.params.id, req.user.sub))) return fail(res, 'Access denied', 403);
    done(res, await db.query('DELETE FROM class_students WHERE class_id = $1 AND child_id = $2',
      [req.params.id, req.params.childId]));
  }, TEACHER);

  // ---------- Questions (teachers and admins) ----------
  const STAFF = ['teacher', 'admin'];
  const checkQuestion = ({ prompt, options, answer } = {}) =>
    prompt && Array.isArray(options) && options.length >= 2 && options.includes(answer);
  const BAD_QUESTION = 'Give a question, 2+ options, and an answer that is one of them';
  const DUPLICATE = 'This activity already has that question';

  route('get', '/api/content', async (req, res) => {
    const activities = await db.query('SELECT id, title FROM activities ORDER BY title');
    const questions = await db.query(
      `SELECT c.id, a.title AS activity, c.language, c.prompt, c.options,
              c.correct_answer AS answer, c.category AS "errorType"
       FROM activity_content c JOIN activities a ON a.id = c.activity_id
       WHERE NOT c.deleted
       ORDER BY a.title, c.created_at, c.question_key`);
    res.json({ activities: activities.rows, questions: questions.rows });
  }, STAFF);

  route('post', '/api/content', async (req, res) => {
    const { activityId, language = 'en', prompt, options, answer, errorType, speak, passage } = req.body ?? {};
    if (!activityId || !checkQuestion(req.body)) return fail(res, BAD_QUESTION);
    // Results are matched by question text, so it must be unique in an activity
    const same = await db.query(
      'SELECT 1 FROM activity_content WHERE activity_id = $1 AND language = $2 AND prompt = $3 AND NOT deleted',
      [activityId, language, prompt]);
    if (same.rowCount) return fail(res, DUPLICATE, 409);
    await db.query(
      `INSERT INTO activity_content
         (activity_id, question_key, language, category, question_type, prompt, options, correct_answer, speak, passage)
       VALUES ($1, gen_random_uuid()::text, $2, $3, 'multiple_choice', $4, $5, $6, $7, $8)`,
      [activityId, language, errorType || null, prompt, JSON.stringify(options), JSON.stringify(answer),
       speak || null, passage || null]);
    res.status(201).json({ ok: true });
  }, STAFF);

  route('put', '/api/content/:id', async (req, res) => {
    if (!checkQuestion(req.body)) return fail(res, BAD_QUESTION);
    const { prompt, options, answer } = req.body;
    const same = await db.query(
      `SELECT 1 FROM activity_content c JOIN activity_content me
         ON me.activity_id = c.activity_id AND me.language = c.language
       WHERE me.id = $1 AND c.id <> me.id AND c.prompt = $2 AND NOT c.deleted`, [req.params.id, prompt]);
    if (same.rowCount) return fail(res, DUPLICATE, 409);
    // If the wording changes, the old read-aloud text no longer fits
    done(res, await db.query(
      `UPDATE activity_content SET
         speak = CASE WHEN prompt = $2 THEN speak END,
         prompt = $2, options = $3, correct_answer = $4
       WHERE id = $1`, [req.params.id, prompt, JSON.stringify(options), JSON.stringify(answer)]));
  }, STAFF);

  route('delete', '/api/content/:id', async (req, res) => {
    // Hidden, not erased: children's earlier answers still point to this question
    done(res, await db.query('UPDATE activity_content SET deleted = TRUE WHERE id = $1', [req.params.id]));
  }, STAFF);
}