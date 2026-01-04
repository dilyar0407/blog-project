/**
 * SQLite 连接管理（Promise API）。
 * 数据文件默认位于 data/blog.db
 */

const path = require('path');
const fs = require('fs');
const sqlite3 = require('sqlite3');
const { open } = require('sqlite');

let dbPromise = null;

function getDbPath() {
  return path.join(__dirname, '..', 'data', 'blog.db');
}

async function getDb() {
  if (!dbPromise) {
    const dbPath = getDbPath();
    const dir = path.dirname(dbPath);

    // 注意：此处不主动建表，避免“启动服务即改动数据”。建表由 init-db 脚本负责。
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });

    dbPromise = open({
      filename: dbPath,
      driver: sqlite3.Database
    });
  }

  const db = await dbPromise;
  // 更安全的外键约束
  await db.exec('PRAGMA foreign_keys = ON;');
  return db;
}

module.exports = { getDb, getDbPath };
