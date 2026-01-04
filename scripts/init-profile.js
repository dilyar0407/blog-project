/**
 * 初始化个人信息表
 * 执行：node scripts/init-profile.js
 */

const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const fs = require('fs');

const dbPath = path.join(__dirname, '..', 'data', 'blog.db');
const schemaPath = path.join(__dirname, '..', 'db', 'profile-schema.sql');

console.log('[init-profile] 数据库路径:', dbPath);
console.log('[init-profile] Schema 文件路径:', schemaPath);

// 读取 schema 文件
const schema = fs.readFileSync(schemaPath, 'utf-8');

// 连接数据库
const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error('[init-profile] 数据库连接失败:', err);
    process.exit(1);
  }
  
  console.log('[init-profile] 数据库连接成功');
  
  // 执行 schema
  db.exec(schema, (err) => {
    if (err) {
      console.error('[init-profile] 执行 Schema 失败:', err);
      db.close();
      process.exit(1);
    }
    
    console.log('[init-profile] ✅ 个人信息表初始化完成');
    
    // 验证表是否存在
    db.get("SELECT name FROM sqlite_master WHERE type='table' AND name='profiles'", (err, row) => {
      if (err) {
        console.error('[init-profile] 验证表失败:', err);
      } else if (row) {
        console.log('[init-profile] ✅ profiles 表已创建');
      } else {
        console.log('[init-profile] ❌ profiles 表未创建');
      }
      
      db.close();
    });
  });
});
