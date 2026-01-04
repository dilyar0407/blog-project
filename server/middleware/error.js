/**
 * 统一错误处理：
 * - AppError：业务/参数错误
 * - 其他错误：返回 500，并避免泄漏堆栈（开发环境可查看 console）
 */

class AppError extends Error {
  constructor(status, message, details) {
    super(message);
    this.status = status;
    this.details = details;
  }
}

function notFoundHandler(req, res, next) {
  res.status(404).json({
    ok: false,
    error: { message: `Not Found: ${req.method} ${req.path}` }
  });
}

function errorHandler(err, req, res, next) {
  const status = err.status || 500;
  const message = err.message || 'Server Error';

  if (status >= 500) {
    console.error('[error]', err);
  }

  res.status(status).json({
    ok: false,
    error: {
      message,
      details: err.details
    }
  });
}

module.exports = { AppError, notFoundHandler, errorHandler };
