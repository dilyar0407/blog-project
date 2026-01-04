const { AppError } = require('./error');

/**
 * 简单参数校验工具（轻量、够用）。
 * 规则举例：
 *  - required: true
 *  - type: 'string' | 'number' | 'boolean'
 *  - minLen/maxLen
 */
function validateBody(schema) {
  return (req, res, next) => {
    const body = req.body || {};
    const errors = [];

    for (const [key, rule] of Object.entries(schema)) {
      const value = body[key];

      if (rule.required && (value === undefined || value === null || value === '')) {
        errors.push({ field: key, message: '必填' });
        continue;
      }

      if (value === undefined || value === null) continue;

      if (rule.type) {
        const t = Array.isArray(value) ? 'array' : typeof value;
        if (t !== rule.type) {
          errors.push({ field: key, message: `类型应为 ${rule.type}` });
          continue;
        }
      }

      if (rule.type === 'string') {
        if (rule.minLen != null && value.length < rule.minLen) errors.push({ field: key, message: `长度至少 ${rule.minLen}` });
        if (rule.maxLen != null && value.length > rule.maxLen) errors.push({ field: key, message: `长度最多 ${rule.maxLen}` });
      }

      if (rule.type === 'number') {
        if (Number.isNaN(value)) errors.push({ field: key, message: '数字无效' });
        if (rule.min != null && value < rule.min) errors.push({ field: key, message: `应 >= ${rule.min}` });
        if (rule.max != null && value > rule.max) errors.push({ field: key, message: `应 <= ${rule.max}` });
      }
    }

    if (errors.length) return next(new AppError(400, '参数校验失败', errors));
    next();
  };
}

function toInt(v, def) {
  const n = Number.parseInt(v, 10);
  return Number.isFinite(n) ? n : def;
}

function clamp(n, min, max) {
  return Math.max(min, Math.min(max, n));
}

module.exports = { validateBody, toInt, clamp };
