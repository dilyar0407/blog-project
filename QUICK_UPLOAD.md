# 快速上传指南

## 📋 项目类型
**原生HTML + Express后端**

---

## ✅ 必须上传的核心文件

### 前端（public/）
```
✅ index.html          # 主页
✅ blog.html           # 博客列表页
✅ about.html          # 关于我页
✅ admin.html          # 后台管理页
✅ post.html           # 博客详情页
✅ profile.html        # 个人信息页
✅ assets/styles.css   # 全局样式
✅ assets/app.js       # 公共JS
✅ assets/admin.js     # 后台JS
✅ assets/blog.js      # 博客JS
```

### 后端（server/）
```
✅ app.js              # Express入口
✅ db.js               # 数据库连接
✅ routes/auth.js      # 登录接口
✅ routes/posts.js     # 文章接口
✅ routes/comments.js  # 评论接口
✅ routes/uploads.js   # 上传接口
✅ routes/profile.js   # 个人信息接口
✅ middleware/auth.js  # JWT鉴权
✅ middleware/error.js # 错误处理
```

### 配置文件
```
✅ package.json        # 项目依赖
✅ package-lock.json   # 依赖锁定
✅ vercel.json         # Vercel配置
✅ .gitignore          # Git忽略配置
✅ .env.example        # 环境变量示例
```

### 其他
```
✅ scripts/init-db.js  # 数据库初始化
✅ scripts/reset-db.js # 数据库重置
✅ api/index.js        # Vercel函数入口
✅ README.md           # 项目说明
✅ 部署文档（*.md）     # 部署指南
```

---

## ❌ 必须排除的文件

```
❌ node_modules/       # 依赖包（通过npm install安装）
❌ .env                # 环境变量（含密钥）
❌ data/               # SQLite数据库
❌ uploads/            # 上传的图片
❌ *.log               # 日志文件
❌ .DS_Store           # 系统文件
```

---

## 🚀 快速上传步骤

### 步骤1：验证文件
```bash
# 运行验证脚本（Windows）
verify-upload.bat

# 或手动检查核心文件是否存在
ls public/*.html
ls server/routes/*.js
cat package.json
```

---

### 步骤2：初始化Git仓库
```bash
cd c:/Users/ASUS/CodeBuddy/个人网站
git init
```

---

### 步骤3：添加文件（自动过滤.gitignore）
```bash
git add .
```

---

### 步骤4：查看将要上传的文件
```bash
git status
```

**应该看到**：
- ✅ public/目录中的HTML、CSS、JS文件
- ✅ server/目录中的后端文件
- ✅ scripts/目录中的数据库脚本
- ✅ api/目录中的Vercel配置
- ✅ package.json、vercel.json
- ✅ .gitignore

**不应该看到**：
- ❌ node_modules/
- ❌ .env
- ❌ data/
- ❌ uploads/
- ❌ *.log

---

### 步骤5：提交更改
```bash
git commit -m "初始提交：个人博客项目"
```

---

### 步骤6：连接GitHub仓库
```bash
# 替换YOUR_USERNAME为你的GitHub用户名
git remote add origin https://github.com/YOUR_USERNAME/personal-blog.git
```

---

### 步骤7：推送到GitHub
```bash
git branch -M main
git push -u origin main
```

---

## 📝 .gitignore配置

当前`.gitignore`已配置：
```
node_modules/
.env
data/
uploads/
*.log
.DS_Store
```

---

## ✅ 上传后验证

### 本地测试
```bash
# 在另一个目录克隆仓库
cd /path/to/test
git clone https://github.com/YOUR_USERNAME/personal-blog.git
cd personal-blog

# 安装依赖
npm install

# 初始化数据库
npm run init-db

# 启动服务
npm run dev
```

**验证清单**：
- [ ] npm install 成功
- [ ] npm run init-db 成功
- [ ] npm run dev 成功
- [ ] 访问 http://localhost:3000 正常
- [ ] 所有功能正常

---

## 📚 详细文档

- **UPLOAD_CHECKLIST.md** - 完整文件清单和验证步骤
- **GITHUB_DEPLOYMENT.md** - GitHub + Vercel部署指南
- **DATABASE_MIGRATION.md** - 数据库迁移方案
- **DEPLOYMENT_TROUBLESHOOTING.md** - 部署问题排查

---

## ⚠️ 常见问题

### Q1：误传了node_modules怎么办？
```bash
# 从暂存区移除
git rm --cached -r node_modules/
git commit -m "移除node_modules"
git push
```

### Q2：上传后发现.env文件怎么办？
```bash
# 从Git历史中删除
git filter-branch --force --index-filter \
  'git rm --cached --ignore-unmatch .env' \
  --prune-empty --tag-name-filter cat -- --all

# 强制推送
git push origin --force --all
```

### Q3：克隆后无法运行？
**检查**：
1. package.json是否存在
2. server/app.js是否存在
3. public/目录是否存在

---

**开始上传吧！🎉**
