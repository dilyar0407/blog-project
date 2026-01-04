## dilyar 的个人博客（可运行版：Express + SQLite + 静态前端）


这是一个**轻量、易部署**的个人博客示例项目：
- **后端**：Node.js + Express（RESTful + JSON）
- **数据库**：SQLite（本地单文件）
- **前端**：原生 HTML + TailwindCSS（CDN）+ 原生 JS

---

## 目录结构

- `server/`：后端服务
  - `app.js`：服务入口（API + 静态站点）
  - `db.js`：SQLite 连接
  - `routes/`：路由（auth/posts/comments）
  - `middleware/`：鉴权、校验、错误处理
- `public/`：前端静态页面
  - `index.html`：首页（列表/分类/搜索/分页）
  - `post.html`：详情页（阅读量/点赞/评论）
  - `admin.html`：后台管理（登录 + 文章 CRUD + 评论删除）
  - `assets/`：前端脚本与少量样式
- `scripts/`：数据库脚本
  - `init-db.js`：创建表并写入测试数据（含管理员账号）
  - `reset-db.js`：重置数据库
- `db/schema.sql`：表结构对照（便于查看/迁移）
- `data/blog.db`：SQLite 数据库文件（运行后生成，默认已被 `.gitignore` 忽略）
- `uploads/`：上传文件目录（运行后生成，默认已被 `.gitignore` 忽略）


---

## 本地运行步骤（完整联调）

### 1）安装依赖

```bash
npm install
```

### 2）初始化数据库（建表 + 测试数据）

```bash
npm run init-db
```

如果你想清空并重建数据：

```bash
npm run reset-db
```


默认管理员账号密码：
- 用户名：`admin`
- 密码：`admin123`

你也可以用环境变量自定义（可复制 `.env.example` 为 `.env`）：
- `ADMIN_USERNAME`
- `ADMIN_PASSWORD`
- `JWT_SECRET`
- `PORT`

> 说明：服务端已集成 `dotenv`，会自动读取根目录的 `.env`。


### 3）启动服务

```bash
npm run dev
```

打开：
- 前台首页：`http://localhost:3000/`
- 文章详情：`http://localhost:3000/post?id=1`
- 后台管理：`http://localhost:3000/admin`

---

## API 说明（核心）

- **登录**：`POST /api/auth/login`
- **文章**：
  - `GET /api/posts`（分页/分类/搜索/状态）
  - `GET /api/posts/:id`
  - `POST /api/posts`（需 Bearer Token）
  - `PUT /api/posts/:id`（需 Bearer Token）
  - `DELETE /api/posts/:id`（需 Bearer Token）
  - `POST /api/posts/:id/like`
- **评论**：
  - `GET /api/posts/:id/comments`
  - `POST /api/posts/:id/comments`
  - `DELETE /api/comments/:id`（需 Bearer Token）
  - `GET /api/admin/comments`（需 Bearer Token）
- **图片上传（后台插图）**：
  - `POST /api/uploads/images`（需 Bearer Token，`multipart/form-data`，字段名 `images`，支持多张）
  - `DELETE /api/uploads/images`（需 Bearer Token，JSON body: `{ path }` 或 `{ url }`）
  - 访问 URL：`/uploads/images/YYYY/MM/xxx.(jpg|png|webp)`


所有返回统一为：
- 成功：`{ ok: true, data: ... }`
- 失败：`{ ok: false, error: { message, details? } }`

---

## 图片上传功能使用说明

### 后台插图（推荐用法）
1. 启动服务：`npm run dev`
2. 打开后台：`http://localhost:3000/admin`，登录管理员
3. 点击「新增文章」或编辑文章，在编辑弹窗里找到「插入图片」区域
4. 拖拽/选择图片上传（JPG/PNG/WEBP，单张 ≤ 5MB）
5. 上传成功后会自动在正文光标处插入 Markdown：`![](/uploads/images/...)`
6. 保存文章后，在详情页即可正常显示图片

### 常见问题排查
- **提示未登录/401**：上传接口带鉴权，只能在后台登录后使用。
- **提示图片大小超过 5MB**：请压缩图片或换更小尺寸。
- **提示类型不支持**：仅允许 JPG/PNG/WEBP。
- **图片无法访问**：确认服务已启动，并且访问路径以 `/uploads/` 开头。

### 如何扩展为云存储（OSS/COS 等）
当前实现是“本地落盘 + Express 静态托管”。要切换到对象存储，建议：
- 在 `server/routes/uploads.js` 中，把 `fs.writeFile` 换成上传到 OSS/COS/S3 的 SDK 调用
- 返回 `url` 直接使用云端的公开访问 URL（或使用带签名的临时 URL）
- 删除接口改为调用对象存储的删除 API

---

## 部署说明

本项目支持多种部署方式，推荐使用 **Vercel** 进行快速部署。

### 快速部署到Vercel（推荐）

详细的分步骤部署指南，请查看：📖 [GITHUB_DEPLOYMENT.md](./GITHUB_DEPLOYMENT.md)

**快速步骤**：
1. 上传代码到GitHub
2. 在Vercel中导入GitHub仓库
3. 自动部署完成

**相关文档**：
- 📖 [数据库迁移指南](./DATABASE_MIGRATION.md) - 从SQLite迁移到PostgreSQL
- 📖 [常见问题解决](./DEPLOYMENT_TROUBLESHOOTING.md) - 部署问题排查

### 本地/服务器运行
- 安装 Node.js（建议 18+）
- `npm install --production`
- `npm run init-db`（首次）
- `npm start`

### 反向代理（可选）
用 Nginx / Caddy 反向代理到 `http://127.0.0.1:3000` 即可。

---

## 可扩展优化建议

- **安全**：生产环境建议增加 CSRF、防暴力破解、更严格的 CORS 白名单、开启 HTTPS。
- **内容编辑**：可将后台替换为 Vue3 + Vite，并引入更强编辑器（如 TipTap）。
- **性能**：列表接口增加缓存、全文检索可改用 FTS5 或外部搜索服务。
- **图片**：可加本地上传或对象存储。
