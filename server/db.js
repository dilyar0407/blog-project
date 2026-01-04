/**
 * SQLite 连接管理（Promise API）。
 * 支持 Vercel Serverless 环境自动初始化
 */

const path = require('path');
const fs = require('fs');
const sqlite3 = require('sqlite3');
const { open } = require('sqlite');
const bcrypt = require('bcryptjs');

let dbPromise = null;
let initialized = false;

function getDbPath() {
  // Vercel 环境使用 /tmp 目录
  if (process.env.VERCEL) {
    return '/tmp/blog.db';
  }
  return path.join(__dirname, '..', 'data', 'blog.db');
}

async function initializeDatabase(db) {
  if (initialized) return;
  
  console.log('[db] Initializing database...');
  
  // 创建表结构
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

    CREATE TABLE IF NOT EXISTS profiles (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL DEFAULT 'dilyar',
      gender TEXT NOT NULL DEFAULT '男',
      birthday TEXT NOT NULL DEFAULT '1999-01-01',
      profession TEXT NOT NULL DEFAULT '前端开发与设计',
      hobbies TEXT NOT NULL DEFAULT '阅读技术博客,编程与开源,音乐欣赏,运动健身,游戏体验',
      skills TEXT NOT NULL DEFAULT '前端开发:熟练使用 Vue3 + React + TailwindCSS，构建高性能、响应式的现代化 Web 应用|UI/UX 设计:注重用户体验和视觉细节，能够从用户角度设计直观、美观的界面交互|高效学习:快速掌握新技术栈，善于将理论知识转化为实际项目经验|团队协作:良好的沟通能力，能够与团队成员高效协作，共同完成项目目标',
      avatar_url TEXT,
      updated_at TEXT NOT NULL,
      created_at TEXT NOT NULL
    );
  `);

  // 检查并创建管理员账号
  const username = process.env.ADMIN_USERNAME || 'admin';
  const password = process.env.ADMIN_PASSWORD || 'admin123';
  const now = new Date().toISOString();
  
  const existingUser = await db.get('SELECT id FROM users WHERE username = ?', [username]);
  if (!existingUser) {
    const passwordHash = await bcrypt.hash(password, 10);
    await db.run(
      'INSERT INTO users (username, password_hash, created_at) VALUES (?, ?, ?)',
      [username, passwordHash, now]
    );
    console.log(`[db] Created admin user: ${username}`);
  }

  // 检查并创建默认个人信息
  const existingProfile = await db.get('SELECT id FROM profiles LIMIT 1');
  if (!existingProfile) {
    await db.run(
      `INSERT INTO profiles (name, gender, birthday, profession, hobbies, skills, updated_at, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        'dilyar',
        '男',
        '1999-01-01',
        '前端开发与设计',
        '阅读技术博客,编程与开源,音乐欣赏,运动健身,游戏体验',
        '前端开发:熟练使用 Vue3 + React + TailwindCSS，构建高性能、响应式的现代化 Web 应用|UI/UX 设计:注重用户体验和视觉细节，能够从用户角度设计直观、美观的界面交互|高效学习:快速掌握新技术栈，善于将理论知识转化为实际项目经验|团队协作:良好的沟通能力，能够与团队成员高效协作，共同完成项目目标',
        now,
        now
      ]
    );
    console.log('[db] Created default profile');
  }

  // 检查并创建示例文章
  const postCount = await db.get('SELECT COUNT(1) AS c FROM posts');
  if ((postCount?.c || 0) === 0) {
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
      }
    ];

    for (const p of posts) {
      await db.run(
        `INSERT INTO posts (title, summary, content, category, status, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [p.title, p.summary, p.content, p.category, p.status, now, now]
      );
    }
    console.log('[db] Created sample posts');
  }

  initialized = true;
  console.log('[db] Database initialized successfully');
}

async function getDb() {
  if (!dbPromise) {
    const dbPath = getDbPath();
    const dir = path.dirname(dbPath);

    // 确保目录存在
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }

    dbPromise = open({
      filename: dbPath,
      driver: sqlite3.Database
    });
  }

  const db = await dbPromise;
  await db.exec('PRAGMA foreign_keys = ON;');
  
  // 在 Vercel 环境中自动初始化数据库
  if (process.env.VERCEL || !initialized) {
    await initializeDatabase(db);
  }
  
  return db;
}

module.exports = { getDb, getDbPath };
