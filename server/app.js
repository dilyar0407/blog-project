/**
 * Express 应用入口：
 * - 提供 REST API（/api）
 * - 提供静态前端（/）
 */

require('dotenv').config();

const path = require('path');

const express = require('express');
const cors = require('cors');
const morgan = require('morgan');

const { getDb } = require('./db');
const { notFoundHandler, errorHandler } = require('./middleware/error');

const authRoutes = require('./routes/auth');
const postRoutes = require('./routes/posts');
const commentRoutes = require('./routes/comments');
const uploadRoutes = require('./routes/uploads');
const profileRoutes = require('./routes/profile');


const app = express();

// ===== 基础中间件 =====
app.use(cors());
app.use(express.json({ limit: '1mb' }));
app.use(morgan('dev'));

// 让 API 在首次请求时确保数据库已打开（并在 DB 不存在时给出友好提示）
app.use(async (req, res, next) => {
  try {
    await getDb();
    next();
  } catch (err) {
    next(err);
  }
});

// ===== API 路由 =====
app.use('/api/auth', authRoutes);
app.use('/api/posts', postRoutes);
app.use('/api', commentRoutes);
app.use('/api/uploads', uploadRoutes);
app.use('/api/profile', profileRoutes);

// ===== 静态资源（前端 + 上传图片） =====
const publicDir = path.join(__dirname, '..', 'public');
const uploadsDir = path.join(__dirname, '..', 'uploads');

// 上传图片访问：/uploads/images/...
app.use('/uploads', express.static(uploadsDir));

// 前端静态资源
app.use(express.static(publicDir));


// SPA/多页静态：显式映射
app.get('/', (req, res) => res.sendFile(path.join(publicDir, 'index.html')));
app.get('/blog', (req, res) => res.sendFile(path.join(publicDir, 'blog.html')));
app.get('/about', (req, res) => res.sendFile(path.join(publicDir, 'about.html')));
app.get('/post', (req, res) => res.sendFile(path.join(publicDir, 'post.html')));
app.get('/admin', (req, res) => res.sendFile(path.join(publicDir, 'admin.html')));
app.get('/profile', (req, res) => res.sendFile(path.join(publicDir, 'profile.html')));

// ===== 404 + 错误处理 =====
app.use(notFoundHandler);
app.use(errorHandler);

const PORT = Number(process.env.PORT || 3000);

// 仅在本地开发环境启动服务器
if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`[blog] server running at http://localhost:${PORT}`);
    console.log(`[blog] tip: first run "npm run init-db" to create SQLite database.`);
  });
}

// 导出app供Vercel使用
module.exports = app;
