/**
 * 初始化数据库：
 * - 创建表结构
 * - 写入管理员账号
 * - 写入测试文章/评论数据
 *
 * 用法：npm run init-db
 */

require('dotenv').config();

const fs = require('fs');

const path = require('path');
const bcrypt = require('bcryptjs');
const sqlite3 = require('sqlite3');
const { open } = require('sqlite');

function getDbPath() {
  return path.join(__dirname, '..', 'data', 'blog.db');
}

async function main() {
  const dbPath = getDbPath();
  const dir = path.dirname(dbPath);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });

  const db = await open({ filename: dbPath, driver: sqlite3.Database });
  await db.exec('PRAGMA foreign_keys = ON;');

  // 表结构
  await db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS posts (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      summary TEXT NOT NULL,
      content TEXT NOT NULL,
      category TEXT NOT NULL,
      status TEXT NOT NULL CHECK (status IN ('published','draft')),
      views INTEGER NOT NULL DEFAULT 0,
      likes INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS comments (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      post_id INTEGER NOT NULL,
      name TEXT NOT NULL,
      content TEXT NOT NULL,
      created_at TEXT NOT NULL,
      FOREIGN KEY (post_id) REFERENCES posts(id) ON DELETE CASCADE
    );
  `);

  // 管理员账号
  const username = process.env.ADMIN_USERNAME || 'admin';
  const password = process.env.ADMIN_PASSWORD || 'admin123';
  const now = new Date().toISOString();
  const passwordHash = await bcrypt.hash(password, 10);

  await db.run(
    `INSERT INTO users (username, password_hash, created_at)
     VALUES (?, ?, ?)
     ON CONFLICT(username) DO UPDATE SET password_hash=excluded.password_hash`,
    [username, passwordHash, now]
  );

  // 测试文章数据（如果已有文章，则不重复插入）
  const row = await db.get('SELECT COUNT(1) AS c FROM posts');
  if ((row?.c || 0) === 0) {
    const posts = [
      {
        title: '欢迎来到 dilyar 的个人博客',

        summary: '这是一篇示例文章：你可以在后台管理页编辑/新增更多内容。',
        category: '随笔',
        status: 'published',
        content: `# 欢迎\n\n这是一个 **Express + SQLite + 静态前端** 的轻量博客示例。\n\n## 功能\n- 首页文章列表/分类/搜索\n- 文章详情：阅读量、点赞、评论\n- 后台：登录后可增删改查文章、删除评论\n\n> 你可以把内容当作 Markdown 来写。`
      },
      {
        title: '开发记录：从 0 到 1',
        summary: '记录本项目目录结构与运行方式，方便后续部署与扩展。',
        category: '开发',
        status: 'published',
        content: `# 开发记录\n\n- 数据库在 \`data/blog.db\`\n- API 前缀为 \`/api\`\n- 前端静态页面在 \`public/\`\n\n后续可以替换为 Vue3 + Vite 版本。`
      },
      {
        title: '草稿：待发布的文章',
        summary: '这是一篇草稿，只会在后台看到。',
        category: '随笔',
        status: 'draft',
        content: `# 草稿\n\n只有后台能看到这篇文章。`
      }
    ];

    for (const p of posts) {
      await db.run(
        `INSERT INTO posts (title, summary, content, category, status, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [p.title, p.summary, p.content, p.category, p.status, now, now]
      );
    }

    // 给第一篇文章塞几条评论
    const first = await db.get('SELECT id FROM posts ORDER BY id ASC LIMIT 1');
    if (first?.id) {
      await db.run(
        `INSERT INTO comments (post_id, name, content, created_at)
         VALUES (?, ?, ?, ?)`,
        [first.id, '访客A', '写得不错，期待更多！', now]
      );
      await db.run(
        `INSERT INTO comments (post_id, name, content, created_at)
         VALUES (?, ?, ?, ?)`,
        [first.id, '访客B', '后台在哪？我也想管理文章～', now]
      );
    }
  }

  await db.close();
  console.log(`[init-db] done. admin: ${username} / ${password}`);
  console.log('[init-db] db path:', dbPath);
}

main().catch((err) => {
  console.error('[init-db] failed:', err);
  process.exit(1);
});
