/**
 * 重置数据库（删除 data/blog.db 后重新 init）。
 * 用法：npm run reset-db
 */

const fs = require('fs');
const path = require('path');

const { spawnSync } = require('child_process');

const dbPath = path.join(__dirname, '..', 'data', 'blog.db');
if (fs.existsSync(dbPath)) {
  fs.unlinkSync(dbPath);
  console.log('[reset-db] removed', dbPath);
}

const r = spawnSync(process.execPath, [path.join(__dirname, 'init-db.js')], {
  stdio: 'inherit',
  env: process.env
});

process.exit(r.status ?? 0);
