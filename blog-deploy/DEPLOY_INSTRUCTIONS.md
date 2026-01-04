# blog-deploy 部署文件夹

## 文件夹说明

此文件夹包含所有需要部署到GitHub + Vercel的文件。

## 文件结构

```
blog-deploy/
├── public/          # 前端HTML/CSS/JS文件
│   ├── index.html
│   ├── blog.html
│   ├── about.html
│   ├── admin.html
│   ├── post.html
│   ├── profile.html
│   └── assets/      # 静态资源
│       ├── styles.css
│       ├── app.js
│       ├── admin.js
│       └── blog.js
├── server/          # 后端Express文件
│   ├── app.js
│   ├── db.js
│   ├── routes/      # API路由
│   └── middleware/  # 中间件
├── api/             # Vercel配置
├── scripts/         # 数据库脚本
│   ├── init-db.js
│   └── reset-db.js
├── db/              # 数据库文档
├── package.json     # 项目依赖
├── package-lock.json
├── vercel.json      # Vercel配置
├── .gitignore       # Git忽略配置
├── .env.example     # 环境变量示例
├── README.md        # 项目说明
├── DEPLOY_INSTRUCTIONS.md  # 本文档
└── 部署文档（*.md）  # 部署指南
```

## 快速部署步骤

### 步骤1：初始化Git仓库
```bash
cd blog-deploy
git init
```

### 步骤2：添加文件到Git
```bash
git add .
```

### 步骤3：提交更改
```bash
git commit -m "初始提交：个人博客项目"
```

### 步骤4：连接GitHub仓库
```bash
# 替换YOUR_USERNAME为你的GitHub用户名
git remote add origin https://github.com/YOUR_USERNAME/personal-blog.git
```

### 步骤5：推送到GitHub
```bash
git branch -M main
git push -u origin main
```

### 步骤6：部署到Vercel
```bash
# 安装Vercel CLI
npm install -g vercel

# 登录Vercel
vercel login

# 部署项目
vercel

# 生产环境部署
vercel --prod
```

## 验证部署

1. 访问Vercel提供的URL
2. 确认网站正常显示
3. 测试所有功能是否正常

## 详细文档

- `GITHUB_DEPLOYMENT.md` - 完整部署指南
- `DATABASE_MUGRATION.md` - 数据库迁移方案
- `DEPLOYMENT_TROUBLESHOOTING.md` - 问题排查
- `UPLOAD_CHECKLIST.md` - 文件清单
- `INTEGRATE_FOLDER.md` - 整合指南

## 本地测试

在部署前，建议先在本地测试：

```bash
cd blog-deploy

# 安装依赖
npm install

# 初始化数据库
npm run init-db

# 启动服务
npm run dev

# 浏览器访问
# http://localhost:3000
```

## 环境变量配置

在生产环境部署时，需要在Vercel项目Settings中配置以下环境变量：

```
JWT_SECRET=your-secret-key-change-in-production
```

可选的环境变量（使用PostgreSQL时需要）：
```
DATABASE_URL=postgresql://...
BLOB_READ_WRITE_TOKEN=your-vercel-blob-token
```

## 常见问题

### 问题1：部署后数据库丢失
**原因**：默认使用内存SQLite，每次部署重置
**解决**：参考 `DATABASE_MUGRATION.md` 迁移到PostgreSQL

### 问题2：图片无法显示
**原因**：uploads目录未正确配置
**解决**：检查vercel.json中的路由配置

### 问题3：API请求失败
**原因**：环境变量未配置或CORS问题
**解决**：检查环境变量配置和服务器中间件

## 技术支持

如遇到问题，请查看：
- `DEPLOYMENT_TROUBLESHOOTING.md` - 常见问题解决方案
- `GITHUB_DEPLOYMENT.md` - 详细部署步骤

---

**开始部署吧！** 🚀
