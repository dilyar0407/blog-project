const express = require('express');

const { getDb } = require('../db');
const { AppError } = require('../middleware/error');
const { requireAuth } = require('../middleware/auth');
const { validateBody, toInt, clamp } = require('../middleware/validate');

const router = express.Router();

/**
 * 获取某篇文章评论：
 * GET /api/posts/:id/comments
 */
router.get('/posts/:id/comments', async (req, res, next) => {
  try {
    const postId = toInt(req.params.id, NaN);
    if (!Number.isFinite(postId)) throw new AppError(400, '文章 id 无效');

    const db = await getDb();
    const post = await db.get('SELECT id FROM posts WHERE id = ?', [postId]);
    if (!post) throw new AppError(404, '文章不存在');

    const items = await db.all(
      `SELECT id, post_id, name, content, created_at
       FROM comments
       WHERE post_id = ?
       ORDER BY created_at DESC`,
      [postId]
    );

    res.json({ ok: true, data: { items } });
  } catch (err) {
    next(err);
  }
});

/**
 * 提交评论：
 * POST /api/posts/:id/comments
 */
router.post(
  '/posts/:id/comments',
  validateBody({
    name: { required: true, type: 'string', minLen: 1, maxLen: 30 },
    content: { required: true, type: 'string', minLen: 1, maxLen: 500 }
  }),
  async (req, res, next) => {
    try {
      const postId = toInt(req.params.id, NaN);
      if (!Number.isFinite(postId)) throw new AppError(400, '文章 id 无效');

      const db = await getDb();
      const post = await db.get('SELECT id, status FROM posts WHERE id = ?', [postId]);
      if (!post) throw new AppError(404, '文章不存在');
      if (post.status !== 'published') throw new AppError(400, '该文章未发布，无法评论');

      const { name, content } = req.body;
      const now = new Date().toISOString();
      const r = await db.run(
        `INSERT INTO comments (post_id, name, content, created_at)
         VALUES (?, ?, ?, ?)`,
        [postId, name, content, now]
      );

      const comment = await db.get('SELECT * FROM comments WHERE id = ?', [r.lastID]);
      res.status(201).json({ ok: true, data: comment });
    } catch (err) {
      next(err);
    }
  }
);

/**
 * 管理员删除评论：
 * DELETE /api/comments/:id
 */
router.delete('/comments/:id', requireAuth, async (req, res, next) => {
  try {
    const id = toInt(req.params.id, NaN);
    if (!Number.isFinite(id)) throw new AppError(400, '评论 id 无效');

    const db = await getDb();
    const r = await db.run('DELETE FROM comments WHERE id = ?', [id]);
    if (!r.changes) throw new AppError(404, '评论不存在');

    res.json({ ok: true, data: { deleted: true } });
  } catch (err) {
    next(err);
  }
});

/**
 * 管理员查看评论（分页）：
 * GET /api/admin/comments?page&limit
 */
router.get('/admin/comments', requireAuth, async (req, res, next) => {
  try {
    const page = clamp(toInt(req.query.page, 1), 1, 1000000);
    const limit = clamp(toInt(req.query.limit, 20), 1, 50);
    const offset = (page - 1) * limit;

    const db = await getDb();
    const totalRow = await db.get('SELECT COUNT(1) AS total FROM comments');
    const total = totalRow?.total || 0;

    const items = await db.all(
      `SELECT c.id, c.post_id, c.name, c.content, c.created_at, p.title AS post_title
       FROM comments c
       LEFT JOIN posts p ON p.id = c.post_id
       ORDER BY c.created_at DESC
       LIMIT ? OFFSET ?`,
      [limit, offset]
    );

    res.json({ ok: true, data: { items, page, limit, total, totalPages: Math.ceil(total / limit) } });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
