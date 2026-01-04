const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const { getDb } = require('../db');
const { AppError } = require('../middleware/error');
const { validateBody } = require('../middleware/validate');

const router = express.Router();

/**
 * 管理员登录：
 * POST /api/auth/login
 * body: { username, password }
 * resp: { token }
 */
router.post(
  '/login',
  validateBody({
    username: { required: true, type: 'string', minLen: 2, maxLen: 50 },
    password: { required: true, type: 'string', minLen: 4, maxLen: 100 }
  }),
  async (req, res, next) => {
    try {
      const { username, password } = req.body;
      const db = await getDb();
      const user = await db.get('SELECT id, username, password_hash FROM users WHERE username = ?', [username]);

      if (!user) throw new AppError(401, '账号或密码错误');
      const ok = await bcrypt.compare(password, user.password_hash);
      if (!ok) throw new AppError(401, '账号或密码错误');

      const token = jwt.sign(
        { sub: user.id, username: user.username, role: 'admin' },
        process.env.JWT_SECRET || 'please_change_me',
        { expiresIn: '7d' }
      );

      res.json({ ok: true, data: { token } });
    } catch (err) {
      next(err);
    }
  }
);

module.exports = router;
