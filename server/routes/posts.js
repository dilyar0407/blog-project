const express = require('express');

const { getDb } = require('../db');
const { AppError } = require('../middleware/error');
const { requireAuth, optionalAuth } = require('../middleware/auth');
const { validateBody, toInt, clamp } = require('../middleware/validate');

const router = express.Router();

// 解析可选 token：
// - 游客访问已发布文章不需要登录
// - 后台/草稿访问需要登录
router.use(optionalAuth);

function normalizeStatus(status) {
  if (!status) return 'published';
  if (status === 'published' || status === 'draft' || status === 'all') return status;
  return 'published';
}

/**
 * 从文章内容中提取第一张图片URL
 * 支持 Markdown 图片语法：![](url)
 * 支持 HTML img 标签：<img src="url">
 * @param {string} content - 文章内容
 * @returns {string|null} - 第一张图片的URL，没有则返回 null
 */
function extractFirstImageUrl(content) {
  if (!content || typeof content !== 'string') return null;

  // 优先匹配 Markdown 图片语法：![](url)
  const mdImgRegex = /!\[.*?\]\(([^)]+)\)/i;
  const mdMatch = content.match(mdImgRegex);
  if (mdMatch && mdMatch[1]) {
    const url = mdMatch[1].trim();
    // 确保是相对路径（以 /uploads/ 开头）或完整URL
    if (url.startsWith('/uploads/') || url.startsWith('http')) {
      return url;
    }
  }

  // 匹配 HTML img 标签：<img src="url">
  const htmlImgRegex = /<img[^>]+src=["']([^"']+)["'][^>]*>/i;
  const htmlMatch = content.match(htmlImgRegex);
  if (htmlMatch && htmlMatch[1]) {
    const url = htmlMatch[1].trim();
    if (url.startsWith('/uploads/') || url.startsWith('http')) {
      return url;
    }
  }

  return null;
}

/**
 * 获取文章列表：
 * GET /api/posts?page=1&limit=10&category=&search=&status=published|draft|all
 */
router.get('/', async (req, res, next) => {
  try {
    const page = clamp(toInt(req.query.page, 1), 1, 1000000);
    const limit = clamp(toInt(req.query.limit, 10), 1, 50);
    const offset = (page - 1) * limit;

    const category = (req.query.category || '').toString().trim();
    const search = (req.query.search || '').toString().trim();
    const status = normalizeStatus((req.query.status || '').toString());

    // 保护草稿：只有管理员才能查看 draft/all
    if (status !== 'published' && !req.user) {
      throw new AppError(401, '需要管理员登录才能查看草稿/全部文章');
    }

    const db = await getDb();

    const where = [];
    const params = [];

    if (status !== 'all') {
      where.push('p.status = ?');
      params.push(status);
    }

    if (category) {
      where.push('p.category = ?');
      params.push(category);
    }

    if (search) {
      where.push('(p.title LIKE ? OR p.summary LIKE ? OR p.content LIKE ?)');
      const like = `%${search}%`;
      params.push(like, like, like);
    }

    const whereSql = where.length ? `WHERE ${where.join(' AND ')}` : '';

    const totalRow = await db.get(
      `SELECT COUNT(1) AS total FROM posts p ${whereSql}`,
      params
    );
    const total = totalRow?.total || 0;

    const items = await db.all(
      `SELECT p.id, p.title, p.summary, p.category, p.status, p.created_at, p.updated_at, p.views, p.likes, p.content
       FROM posts p
       ${whereSql}
       ORDER BY p.created_at DESC
       LIMIT ? OFFSET ?`,
      [...params, limit, offset]
    );

    // 为每个文章添加封面图URL（从内容中提取第一张图片）
    const itemsWithCover = items.map(post => {
      const coverImgUrl = extractFirstImageUrl(post.content);
      // 移除 content 字段（列表不需要返回完整内容）
      const { content, ...postWithoutContent } = post;
      return {
        ...postWithoutContent,
        cover_img_url: coverImgUrl
      };
    });

    res.json({
      ok: true,
      data: {
        items: itemsWithCover,
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit)
      }
    });
  } catch (err) {
    next(err);
  }
});

/**
 * 获取文章详情：
 * GET /api/posts/:id?incrementView=true
 */
router.get('/:id', async (req, res, next) => {
  try {
    const id = toInt(req.params.id, NaN);
    if (!Number.isFinite(id)) throw new AppError(400, '文章 id 无效');

    const db = await getDb();

    const post = await db.get(
      `SELECT id, title, summary, content, category, status, created_at, updated_at, views, likes
       FROM posts WHERE id = ?`,
      [id]
    );

    if (!post) throw new AppError(404, '文章不存在');

    // 保护草稿：游客不暴露草稿存在
    if (post.status !== 'published' && !req.user) {
      throw new AppError(404, '文章不存在');
    }

    // 默认增加阅读量（仅已发布文章）
    const inc = (req.query.incrementView ?? 'true').toString() === 'true';
    if (inc && post.status === 'published') {
      await db.run('UPDATE posts SET views = views + 1 WHERE id = ?', [id]);
      post.views += 1;
    }

    res.json({ ok: true, data: post });
  } catch (err) {
    next(err);
  }
});

/**
 * 点赞：
 * POST /api/posts/:id/like
 */
router.post('/:id/like', async (req, res, next) => {
  try {
    const id = toInt(req.params.id, NaN);
    if (!Number.isFinite(id)) throw new AppError(400, '文章 id 无效');

    const db = await getDb();
    const post = await db.get('SELECT id, status FROM posts WHERE id = ?', [id]);
    if (!post) throw new AppError(404, '文章不存在');
    if (post.status !== 'published') throw new AppError(404, '文章不存在');

    await db.run('UPDATE posts SET likes = likes + 1 WHERE id = ?', [id]);
    const row = await db.get('SELECT likes FROM posts WHERE id = ?', [id]);
    res.json({ ok: true, data: { likes: row.likes } });
  } catch (err) {
    next(err);
  }
});


/**
 * 新增文章（管理员）：
 * POST /api/posts
 */
router.post(
  '/',
  requireAuth,
  validateBody({
    title: { required: true, type: 'string', minLen: 2, maxLen: 200 },
    summary: { required: true, type: 'string', minLen: 2, maxLen: 500 },
    content: { required: true, type: 'string', minLen: 1, maxLen: 50000 },
    category: { required: true, type: 'string', minLen: 1, maxLen: 50 },
    status: { required: true, type: 'string', minLen: 4, maxLen: 20 }
  }),
  async (req, res, next) => {
    try {
      const { title, summary, content, category, status } = req.body;
      if (status !== 'published' && status !== 'draft') throw new AppError(400, 'status 只能是 published/draft');

      const db = await getDb();
      const now = new Date().toISOString();
      const result = await db.run(
        `INSERT INTO posts (title, summary, content, category, status, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [title, summary, content, category, status, now, now]
      );

      const post = await db.get('SELECT * FROM posts WHERE id = ?', [result.lastID]);
      res.status(201).json({ ok: true, data: post });
    } catch (err) {
      next(err);
    }
  }
);

/**
 * 编辑文章（管理员）：
 * PUT /api/posts/:id
 */
router.put(
  '/:id',
  requireAuth,
  validateBody({
    title: { required: true, type: 'string', minLen: 2, maxLen: 200 },
    summary: { required: true, type: 'string', minLen: 2, maxLen: 500 },
    content: { required: true, type: 'string', minLen: 1, maxLen: 50000 },
    category: { required: true, type: 'string', minLen: 1, maxLen: 50 },
    status: { required: true, type: 'string', minLen: 4, maxLen: 20 }
  }),
  async (req, res, next) => {
    try {
      const id = toInt(req.params.id, NaN);
      if (!Number.isFinite(id)) throw new AppError(400, '文章 id 无效');

      const { title, summary, content, category, status } = req.body;
      if (status !== 'published' && status !== 'draft') throw new AppError(400, 'status 只能是 published/draft');

      const db = await getDb();
      const now = new Date().toISOString();
      const r = await db.run(
        `UPDATE posts
         SET title = ?, summary = ?, content = ?, category = ?, status = ?, updated_at = ?
         WHERE id = ?`,
        [title, summary, content, category, status, now, id]
      );

      if (!r.changes) throw new AppError(404, '文章不存在');
      const post = await db.get('SELECT * FROM posts WHERE id = ?', [id]);
      res.json({ ok: true, data: post });
    } catch (err) {
      next(err);
    }
  }
);

/**
 * 删除文章（管理员）：
 * DELETE /api/posts/:id
 */
router.delete('/:id', requireAuth, async (req, res, next) => {
  try {
    const id = toInt(req.params.id, NaN);
    if (!Number.isFinite(id)) throw new AppError(400, '文章 id 无效');

    const db = await getDb();
    const r = await db.run('DELETE FROM posts WHERE id = ?', [id]);
    if (!r.changes) throw new AppError(404, '文章不存在');

    res.json({ ok: true, data: { deleted: true } });
  } catch (err) {
    next(err);
  }
});

/**
 * 获取分类列表（给前台导航用）：
 * GET /api/posts/categories
 */
router.get('/_meta/categories', async (req, res, next) => {
  try {
    const db = await getDb();
    const rows = await db.all(
      `SELECT category, COUNT(1) as count
       FROM posts
       WHERE status = 'published'
       GROUP BY category
       ORDER BY count DESC, category ASC`
    );
    res.json({ ok: true, data: rows });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
