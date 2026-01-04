# 数据库迁移指南

## 当前状态
项目使用SQLite数据库，数据存储在`data/`目录下的`.db`文件中。

## 部署方案选择

### 方案1：继续使用SQLite（推荐用于测试）
**优点**：改动最小，配置简单
**缺点**：Vercel Serverless环境不支持持久化存储，每次部署会重置数据库

**适用场景**：开发测试、演示项目

**操作步骤**：
1. 无需修改代码
2. 部署后会使用内存SQLite（数据不持久化）
3. 如需持久化，需使用外部文件存储服务

---

### 方案2：迁移到Vercel Postgres（推荐用于生产）
**优点**：持久化存储、自动备份、高性能
**缺点**：需要修改代码、学习成本

**适用场景**：生产环境、长期项目

**操作步骤**：

#### 步骤1：安装PostgreSQL客户端
```bash
npm install pg
```

#### 步骤2：修改数据库连接代码
修改`server/db.js`：

```javascript
const { Pool } = require('pg');

// 使用环境变量判断使用哪个数据库
let db;

if (process.env.DATABASE_URL && process.env.DATABASE_URL.startsWith('postgres')) {
  // 使用Vercel Postgres
  db = new Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: { rejectUnauthorized: false }
  });
} else {
  // 使用SQLite
  const sqlite3 = require('sqlite3').verbose();
  const { open } = require('sqlite');
  db = open({
    filename: path.join(__dirname, '../data/blog.db'),
    driver: sqlite3.Database
  });
}

module.exports = { getDb };
```

#### 步骤3：修改所有数据库查询代码
将SQLite查询语法改为PostgreSQL兼容语法。

主要差异：
- `INSERT OR REPLACE INTO` → `INSERT ... ON CONFLICT DO UPDATE`
- `LIMIT offset, count` → `LIMIT count OFFSET offset`
- `AUTOINCREMENT` → `SERIAL`

#### 步骤4：创建数据库表
在Vercel Postgres中执行SQL创建表：

```sql
CREATE TABLE users (
  id SERIAL PRIMARY KEY,
  username VARCHAR(255) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE posts (
  id SERIAL PRIMARY KEY,
  title VARCHAR(500) NOT NULL,
  content TEXT NOT NULL,
  category VARCHAR(50),
  cover_url TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE comments (
  id SERIAL PRIMARY KEY,
  post_id INTEGER REFERENCES posts(id) ON DELETE CASCADE,
  author VARCHAR(255) NOT NULL,
  content TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE profile (
  id INTEGER PRIMARY KEY DEFAULT 1,
  name VARCHAR(255),
  email VARCHAR(255),
  bio TEXT,
  avatar_url TEXT,
  skills TEXT,
  interests TEXT,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

#### 步骤5：迁移现有数据
如果需要保留SQLite中的数据，可以编写迁移脚本将数据导出并导入到PostgreSQL。

---

### 方案3：迁移到Supabase PostgreSQL
**优点**：免费额度大、功能丰富、自动API生成
**缺点**：需要注册Supabase账号

**操作步骤**：

1. 在Supabase创建项目
2. 获取DATABASE_URL
3. 按照方案2修改数据库连接代码
4. 在Supabase SQL Editor中创建表

---

### 方案4：迁移到Neon PostgreSQL
**优点**：Serverless架构、无服务器、自动扩展
**缺点**：需要注册Neon账号

**操作步骤**：

1. 在Neon创建项目
2. 获取DATABASE_URL
3. 按照方案2修改数据库连接代码
4. 使用Neon控制台或CLI创建表

---

## 推荐方案

**新手推荐**：方案1（SQLite）用于测试，方案2（Vercel Postgres）用于生产

**快速部署**：方案1（SQLite）→ 部署成功后再考虑迁移

**生产环境**：方案2（Vercel Postgres）或方案3（Supabase）

## 数据备份

无论选择哪个方案，都建议定期备份数据：

- SQLite：备份`.db`文件
- PostgreSQL：使用`pg_dump`或Vercel/Supabase自动备份功能
