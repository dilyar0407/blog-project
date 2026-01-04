const jwt = require('jsonwebtoken');
const { AppError } = require('./error');

/**
 * 可选鉴权：
 * - 没有 token：放行
 * - 有 token 且有效：写入 req.user
 * - 有 token 但无效：返回 401（避免“带着坏 token 也能访问”）
 */
function optionalAuth(req, res, next) {
  const auth = req.headers.authorization || '';
  const token = auth.startsWith('Bearer ') ? auth.slice(7) : null;

  if (!token) return next();

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET || 'please_change_me');
    req.user = payload;
    next();
  } catch (err) {
    return next(new AppError(401, '登录已过期或 token 无效'));
  }
}

function requireAuth(req, res, next) {
  optionalAuth(req, res, (err) => {
    if (err) return next(err);
    if (!req.user) return next(new AppError(401, '未登录：缺少 token'));
    next();
  });
}

module.exports = { requireAuth, optionalAuth };

