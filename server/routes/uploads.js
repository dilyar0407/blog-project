/**
 * 图片上传（管理员）：
 * - POST /api/uploads/images (multipart/form-data)
 * - DELETE /api/uploads/images (JSON)
 *
 * 设计说明：
 * - 仅允许 JPG/PNG/WEBP
 * - 单文件 <= 5MB
 * - 采用 memoryStorage：先做“真实类型”魔数校验，再落盘
 * - 落盘目录：uploads/images/YYYY/MM
 * - 返回图片可访问 URL（由 app.js 静态托管 /uploads）
 */

const express = require('express');
const multer = require('multer');
const crypto = require('crypto');
const path = require('path');
const fs = require('fs/promises');

const { requireAuth } = require('../middleware/auth');
const { AppError } = require('../middleware/error');

const router = express.Router();

const MAX_FILE_SIZE = 5 * 1024 * 1024; // 5MB
const MAX_FILES = 10;

const storage = multer.memoryStorage();

/**
 * 先做基础 MIME 过滤（浏览器声明），随后还会做真实魔数校验。
 * 注意：仅校验 mimetype 不够安全，所以这里不是唯一防线。
 */
function mimeAllowList(mime) {
  // 兼容不同浏览器/移动端的声明（仍会以“魔数”做最终判断）
  return (
    mime === 'image/jpeg' ||
    mime === 'image/jpg' ||
    mime === 'image/pjpeg' ||
    mime === 'image/png' ||
    mime === 'image/x-png' ||
    mime === 'image/webp'
  );
}


const upload = multer({
  storage,
  limits: { fileSize: MAX_FILE_SIZE, files: MAX_FILES },
  fileFilter: (req, file, cb) => {
    if (!mimeAllowList(file.mimetype)) {
      return cb(new AppError(400, '仅允许上传 JPG / PNG / WEBP 图片'));
    }
    cb(null, true);
  }
});

// ===== 真实类型校验（魔数） =====
function detectImageExt(buffer) {
  if (!buffer || buffer.length < 16) return null;

  // JPEG: FF D8 FF
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) return 'jpg';

  // PNG: 89 50 4E 47 0D 0A 1A 0A
  const png = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
  let isPng = true;
  for (let i = 0; i < png.length; i++) {
    if (buffer[i] !== png[i]) {
      isPng = false;
      break;
    }
  }
  if (isPng) return 'png';

  // WEBP: "RIFF....WEBP"
  const riff = buffer.toString('ascii', 0, 4);
  const webp = buffer.toString('ascii', 8, 12);
  if (riff === 'RIFF' && webp === 'WEBP') return 'webp';

  return null;
}

function ymDir(date = new Date()) {
  const y = String(date.getFullYear());
  const m = String(date.getMonth() + 1).padStart(2, '0');
  return { y, m };
}

function safeRandomName(ext) {
  const rand = crypto.randomBytes(6).toString('hex');
  return `${Date.now()}-${rand}.${ext}`;
}

function isPathInside(child, parent) {
  const rel = path.relative(parent, child);
  return rel && !rel.startsWith('..') && !path.isAbsolute(rel);
}

/**
 * 上传图片：
 * form-data: images=<file> (支持多张)
 */
function multerUploadImages(req, res, next) {
  upload.array('images', MAX_FILES)(req, res, (err) => {
    if (!err) return next();

    // fileFilter 里抛出的 AppError
    if (err instanceof AppError) return next(err);

    // multer 典型错误
    if (err.code === 'LIMIT_FILE_SIZE') return next(new AppError(400, '图片大小超过 5MB'));
    if (err.code === 'LIMIT_FILE_COUNT') return next(new AppError(400, `一次最多上传 ${MAX_FILES} 张图片`));

    return next(err);
  });
}

router.post('/images', requireAuth, multerUploadImages, async (req, res, next) => {
  const saved = [];

  try {
    const files = req.files || [];
    if (!files.length) throw new AppError(400, '缺少图片文件字段 images');

    const { y, m } = ymDir();
    const uploadsRoot = path.join(__dirname, '..', '..', 'uploads');
    const imagesRoot = path.join(uploadsRoot, 'images');
    const targetDir = path.join(imagesRoot, y, m);

    await fs.mkdir(targetDir, { recursive: true });

    const out = [];

    for (const f of files) {
      const ext = detectImageExt(f.buffer);
      if (!ext) throw new AppError(400, '文件不是有效的 JPG/PNG/WEBP 图片');

      // 最终判断以“魔数识别 ext”为准：避免某些客户端把 mimetype 报成 image/jpg、image/x-png 等导致误杀
      if (ext !== 'jpg' && ext !== 'png' && ext !== 'webp') {
        throw new AppError(400, '仅允许上传 JPG / PNG / WEBP 图片');
      }


      const filename = safeRandomName(ext);
      const absPath = path.join(targetDir, filename);

      await fs.writeFile(absPath, f.buffer);
      saved.push(absPath);

      // 返回：
      // - url: 浏览器可直接访问
      // - path: 用于后台“未保存前删除”
      const relPath = path.posix.join('uploads', 'images', y, m, filename);
      const url = '/' + relPath; // 由 app.js: app.use('/uploads', express.static(...)) 托管

      out.push({ url, path: relPath, filename, size: f.size, mime: f.mimetype });
    }

    res.status(201).json({ ok: true, data: { items: out } });
  } catch (err) {
    // 若中途失败，尽量清理已落盘文件（避免脏文件堆积）
    await Promise.allSettled(saved.map((p) => fs.unlink(p)));
    next(err);
  }
});


/**
 * 删除已上传图片（管理员）：
 * DELETE /api/uploads/images
 * body: { path?: "uploads/images/...", url?: "/uploads/images/..." }
 */
router.delete('/images', requireAuth, async (req, res, next) => {
  try {
    const p = (req.body?.path || '').toString().trim();
    const u = (req.body?.url || '').toString().trim();

    const rel = (p || u.replace(/^\//, '')).trim();
    if (!rel) throw new AppError(400, '缺少 path/url');

    // 仅允许删除 uploads/images 下的文件
    if (!rel.startsWith('uploads/images/')) throw new AppError(400, '非法路径');

    const uploadsRoot = path.join(__dirname, '..', '..', 'uploads');
    const imagesRoot = path.join(uploadsRoot, 'images');

    // 用系统路径拼接，避免手工处理分隔符
    const abs = path.join(__dirname, '..', '..', rel);
    const absNorm = path.normalize(abs);

    // 关键安全点：禁止通过 .. 跳出 imagesRoot
    if (!isPathInside(absNorm, imagesRoot)) throw new AppError(400, '非法路径');

    await fs.unlink(absNorm);
    res.json({ ok: true, data: { deleted: true } });
  } catch (err) {
    if (err && err.code === 'ENOENT') {
      return next(new AppError(404, '文件不存在或已删除'));
    }
    next(err);
  }
});

module.exports = router;
