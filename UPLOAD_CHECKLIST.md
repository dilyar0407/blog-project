# 博客项目文件上传清单

## 项目类型
**原生HTML + Express后端**（全栈项目）

---

## 一、必须上传/部署的核心文件清单

### 1. 前端核心文件（public/目录）

#### 源码文件
```
public/
├── index.html          # 主页
├── blog.html           # 博客列表页
├── about.html          # 关于我页
├── admin.html          # 后台管理页
├── post.html           # 博客详情页
├── profile.html        # 个人信息页
├── test-cover.html     # 测试页面（可选）
├── profile.js          # 个人信息JS（可选）
└── assets/             # 静态资源
    ├── styles.css      # 全局样式
    ├── app.js          # 公共JS（API封装、工具函数）
    ├── admin.js        # 后台JS（登录、文章CRUD）
    └── blog.js         # 博客JS（列表、筛选）
```

**文件作用说明**：
- `*.html` - 页面结构，每个HTML对应一个路由页面
- `assets/styles.css` - 全局样式（深色主题）
- `assets/app.js` - API请求封装、工具函数、Markdown渲染
- `assets/admin.js` - 后台管理逻辑（登录、文章CRUD、图片上传）
- `assets/blog.js` - 博客列表、分类筛选、搜索功能

---

### 2. 后端核心文件（server/目录）

#### 源码文件
```
server/
├── app.js              # Express应用入口（API路由、静态资源）
├── db.js               # SQLite数据库连接
├── routes/             # API路由
│   ├── auth.js         # 登录/注册接口
│   ├── posts.js        # 文章CRUD接口
│   ├── comments.js     # 评论接口
│   ├── uploads.js      # 图片上传接口
│   └── profile.js      # 个人信息接口
└── middleware/         # 中间件
    ├── auth.js         # JWT鉴权中间件
    ├── error.js        # 错误处理中间件
    └── validate.js     # 数据验证中间件
```

**文件作用说明**：
- `app.js` - Express应用入口，配置路由、中间件、静态资源
- `db.js` - SQLite数据库连接封装
- `routes/auth.js` - POST /api/auth/login（登录）
- `routes/posts.js` - GET/POST/PUT/DELETE /api/posts（文章管理）
- `routes/comments.js` - 评论增删接口
- `routes/uploads.js` - 图片上传接口
- `routes/profile.js` - 个人信息CRUD接口
- `middleware/auth.js` - JWT token验证
- `middleware/error.js` - 统一错误处理
- `middleware/validate.js` - 请求参数验证

---

### 3. Vercel部署配置文件（新增）

```
api/
└── index.js            # Vercel Serverless Functions入口
```

**文件作用**：
- 包装Express应用，适配Vercel Serverless环境

---

### 4. 数据库脚本（scripts/目录）

```
scripts/
├── init-db.js          # 初始化数据库（建表 + 测试数据）
└── reset-db.js         # 重置数据库（清空 + 重建）
```

**文件作用**：
- `init-db.js` - 首次运行创建表结构和测试数据
- `reset-db.js` - 开发时重置数据库

---

### 5. 配置文件

```
根目录/
├── package.json        # 项目依赖和脚本命令（必传）
├── package-lock.json   # 依赖版本锁定（必传，确保版本一致）
├── vercel.json         # Vercel部署配置（必传）
├── .gitignore          # Git忽略文件配置（必传）
├── .env.example        # 环境变量示例（必传，不含真实密钥）
├── README.md           # 项目说明文档（可选但推荐）
└── db/                 # 数据库表结构文档（可选）
    └── schema.sql      # SQL表结构定义
```

**文件作用说明**：
- `package.json` - 定义项目依赖（express、sqlite3、multer等）和脚本命令
- `package-lock.json` - 锁定依赖版本，确保部署时安装相同版本
- `vercel.json` - 配置Vercel构建、路由、环境变量
- `.gitignore` - 指定不需要上传的文件（node_modules、.env等）
- `.env.example` - 环境变量模板，提醒配置项，不含真实值
- `README.md` - 项目说明、本地运行、部署步骤
- `db/schema.sql` - 数据库表结构参考文档

---

### 6. 部署文档（新增，可选但推荐）

```
根目录/
├── GITHUB_DEPLOYMENT.md              # GitHub + Vercel完整部署指南
├── DATABASE_MIGRATION.md              # 数据库迁移指南
├── DEPLOYMENT_TROUBLESHOOTING.md      # 部署问题排查
├── DEPLOYMENT.md                      # Vercel部署说明
└── DEPLOYMENT_SUMMARY.md              # 部署完成总结
```

**文件作用**：
- 提供完整的部署步骤和问题解决方案

---

## 二、必须排除/无需上传的文件清单

### 1. 本地环境冗余文件

```
❌ node_modules/         # 依赖包（通过npm install安装，勿传）
❌ .env                  # 环境变量（含密钥、数据库密码，敏感文件）
❌ data/                 # SQLite数据库文件（运行时生成，勿传）
❌ uploads/              # 上传的图片文件（运行时生成，勿传）
❌ .DS_Store             # macOS系统文件
❌ *.log                 # 日志文件（如server.log）
```

**排除原因**：
- `node_modules/` - 占用空间大，通过`npm install`自动安装
- `.env` - 包含敏感信息（JWT_SECRET、数据库密码等）
- `data/` - SQLite数据库文件，本地运行时生成
- `uploads/` - 用户上传的图片，运行时生成
- `.DS_Store` - macOS系统自动生成的配置文件
- `*.log` - 日志文件，运行时生成

---

### 2. 临时/测试文件（可选排除）

```
⚠️ 启动服务器.bat            # Windows批处理脚本（本地启动用）
⚠️ test-category.bat         # 测试脚本（开发调试用）
⚠️ test-navigation-bar.bat    # 测试脚本（开发调试用）
⚠️ test-navigation.bat       # 测试脚本（开发调试用）
⚠️ test-profile-page.bat     # 测试脚本（开发调试用）
⚠️ test-profile.sh           # 测试脚本（开发调试用）
⚠️ verify-profile.bat        # 验证脚本（开发调试用）
⚠️ -p/                       # 临时目录
⚠️ $null                     # 临时文件

⚠️ 博客分类功能测试指南.md      # 开发测试文档
⚠️ 博客分类功能完成总结.md      # 开发总结文档
⚠️ 博客分类功能新增报告.md      # 开发报告文档
⚠️ 导航栏优化报告.md           # 开发报告文档
⚠️ 导航跳转异常修复报告.md      # 开发报告文档
⚠️ 导航优化总结.md            # 开发总结文档
⚠️ 封面图修复报告.md           # 开发报告文档
⚠️ 个人信息编辑测试指引.md      # 开发测试文档
⚠️ 个人信息编辑功能测试步骤.md   # 开发测试文档
⚠️ 空白页问题修复报告.md       # 开发报告文档
⚠️ 浅色风格删除完成报告.md      # 开发报告文档
⚠️ 浅色风格删除总结.md        # 开发总结文档
⚠️ 问题排查与修复指南.md       # 开发指南文档
⚠️ 修复完成-导航栏优化.md      # 开发总结文档
⚠️ 修复完成-导航跳转.md        # 开发总结文档
⚠️ 修复完成-个人编辑页.md      # 开发总结文档
```

**排除建议**：
- 这些文件仅在本地开发时使用，不影响项目部署
- 可以保留在本地，不提交到GitHub
- 如需排除，在`.gitignore`中添加规则

---

### 3. 编辑器/IDE配置文件（可选排除）

```
⚠️ .idea/                # JetBrains IDE配置（如WebStorm）
⚠️ .vscode/              # VSCode配置
⚠️ *.swp                 # Vim临时文件
⚠️ *~                    # Vim备份文件
```

**排除建议**：
- 个人IDE配置，不影响他人使用项目
- 可以保留在本地，不提交到GitHub

---

## 三、.gitignore配置详解

### 当前.gitignore内容
```
node_modules/
.env
data/
uploads/

.DS_Store
```

### 建议优化的.gitignore（排除更多冗余文件）
```
# 依赖包
node_modules/
package-lock.json  # 如果团队协作使用相同npm版本，可以保留锁定文件

# 环境变量
.env
.env.local
.env.*.local

# 数据库文件
data/
data/*.db
data/*.db-shm
data/*.db-wal

# 上传文件
uploads/
uploads/**/*

# 日志文件
*.log
npm-debug.log*
yarn-debug.log*
yarn-error.log*
server.log

# 系统文件
.DS_Store
Thumbs.db
desktop.ini

# 编辑器/IDE
.idea/
.vscode/
*.swp
*~
.project
.classpath
.settings/

# 临时文件
-p/
$null

# 测试脚本（可选）
*.bat
*.sh
test-*.bat
verify-*.bat

# 开发文档（可选）
博客分类功能*.md
导航*.md
封面图*.md
个人信息*.md
空白页*.md
浅色风格*.md
问题排查*.md
修复完成*.md
```

---

## 四、文件上传筛选方法

### 方法1：使用.gitignore自动过滤
1. 编辑`.gitignore`文件，添加需要排除的文件规则
2. Git会自动忽略这些文件，不会提交到仓库

### 方法2：手动检查文件清单
```bash
# 查看当前所有未被跟踪的文件
git status

# 查看已暂存的文件
git diff --cached --name-only

# 查看将要提交的文件列表
git diff HEAD --name-only
```

### 方法3：查看文件大小
```bash
# 查看工作目录文件大小
du -sh * | sort -hr

# 查看暂存区文件大小
git ls-files -s | awk '{print $2}' | xargs du -sh | sort -hr
```

---

## 五、上传前验证步骤

### 步骤1：检查.gitignore配置
```bash
# 确保.gitignore包含以下内容
cat .gitignore
```

**必须包含**：
- `node_modules/`
- `.env`
- `data/`
- `uploads/`
- `.DS_Store`

---

### 步骤2：检查将要上传的文件
```bash
# 查看未被跟踪的文件
git status

# 确认没有敏感文件和冗余文件
# 如果发现不应上传的文件，添加到.gitignore
git add .gitignore
git commit -m "更新.gitignore"
```

---

### 步骤3：本地测试运行
```bash
# 安装依赖（模拟部署环境）
rm -rf node_modules
npm install

# 初始化数据库
npm run init-db

# 启动服务
npm run dev
```

**验证清单**：
- [ ] 服务正常启动（端口3000）
- [ ] 主页正常显示（http://localhost:3000）
- [ ] 导航栏跳转正常
- [ ] 博客列表正常显示
- [ ] 后台登录正常（用户名：admin，密码：admin123）
- [ ] 数据库功能正常

---

### 步骤4：模拟部署环境（可选）
```bash
# 清理所有生成的文件
rm -rf data/
rm -rf uploads/
rm -rf node_modules/
rm -f server.log

# 重新安装依赖和初始化
npm install
npm run init-db
npm run dev
```

**确认**：
- [ ] 能够从零开始运行项目
- [ ] 不依赖任何本地文件

---

## 六、上传到GitHub的完整步骤

### 步骤1：初始化Git仓库
```bash
cd c:/Users/ASUS/CodeBuddy/个人网站
git init
```

---

### 步骤2：配置.gitignore
```bash
# 确认.gitignore已配置
cat .gitignore

# 如果需要添加排除规则，编辑文件
nano .gitignore  # 或使用其他编辑器
```

---

### 步骤3：查看将要上传的文件
```bash
# 查看所有未跟踪的文件
git status

# 应该看到以下类型的文件（不被.gitignore排除的文件）：
# ✅ public/（HTML、CSS、JS）
# ✅ server/（Express后端）
# ✅ scripts/（数据库脚本）
# ✅ api/（Vercel配置）
# ✅ package.json、package-lock.json
# ✅ vercel.json
# ✅ .gitignore
# ✅ README.md
# ✅ 部署文档（*.md）
# ✅ db/schema.sql

# 不应该看到（应该被.gitignore排除）：
# ❌ node_modules/
# ❌ .env
# ❌ data/
# ❌ uploads/
# ❌ *.log
# ❌ .DS_Store
```

---

### 步骤4：添加文件到暂存区
```bash
# 添加所有文件（自动过滤.gitignore中的文件）
git add .

# 查看已暂存的文件
git diff --cached --name-only
```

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

# 查看远程仓库
git remote -v
```

---

### 步骤7：推送到GitHub
```bash
# 设置默认分支为main
git branch -M main

# 推送到GitHub
git push -u origin main
```

---

### 步骤8：验证上传结果
1. 访问GitHub仓库页面
2. 确认文件结构正确
3. 确认没有敏感文件（.env、node_modules/等）
4. 确认核心文件都已上传

---

## 七、上传后验证规则

### 规则1：克隆仓库测试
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
- [ ] npm install 成功，无依赖错误
- [ ] npm run init-db 成功，数据库初始化
- [ ] npm run dev 成功，服务启动
- [ ] 访问 http://localhost:3000 正常显示
- [ ] 所有功能正常工作

---

### 规则2：检查文件完整性
```bash
# 检查核心文件是否存在
ls -la public/*.html
ls -la server/routes/
ls -la scripts/
cat package.json
cat vercel.json
```

**必须存在的文件**：
- ✅ `public/index.html`
- ✅ `public/blog.html`
- ✅ `public/admin.html`
- ✅ `server/app.js`
- ✅ `server/routes/auth.js`
- ✅ `server/routes/posts.js`
- ✅ `scripts/init-db.js`
- ✅ `package.json`
- ✅ `vercel.json`

---

### 规则3：检查环境变量配置
```bash
# 创建.env文件（从.env.example复制）
cp .env.example .env

# 编辑.env文件，配置环境变量
nano .env
```

**必需的环境变量**：
```
PORT=3000
JWT_SECRET=your-secret-key-here
ADMIN_USERNAME=admin
ADMIN_PASSWORD=admin123
```

---

### 规则4：测试部署到Vercel
```bash
# 安装Vercel CLI
npm install -g vercel

# 登录Vercel
vercel login

# 部署项目
vercel
```

**验证清单**：
- [ ] Vercel部署成功
- [ ] 部署后能访问网站
- [ ] 页面显示正常
- [ ] API接口正常工作
- [ ] 数据库功能正常（若使用PostgreSQL）

---

## 八、常见问题及解决方案

### 问题1：提示"文件过大"
**原因**：误传了node_modules/或其他大文件
**解决**：
```bash
# 1. 从暂存区移除大文件
git rm --cached -r node_modules/

# 2. 提交更改
git commit -m "移除node_modules"

# 3. 确认.gitignore包含node_modules/
cat .gitignore

# 4. 重新推送
git push
```

---

### 问题2：上传后发现敏感文件
**原因**：.gitignore配置不完整
**解决**：
```bash
# 1. 从Git历史中删除敏感文件
git filter-branch --force --index-filter \
  'git rm --cached --ignore-unmatch .env' \
  --prune-empty --tag-name-filter cat -- --all

# 2. 强制推送
git push origin --force --all

# 3. 更新.gitignore
echo ".env" >> .gitignore
git add .gitignore
git commit -m "添加.env到.gitignore"
git push
```

---

### 问题3：克隆后无法运行
**原因**：缺少必要文件
**解决**：
1. 检查`package.json`是否存在
2. 检查`server/app.js`是否存在
3. 检查`public/`目录是否存在
4. 确认`.gitignore`没有排除核心文件

---

### 问题4：依赖安装失败
**原因**：package.json配置错误或依赖版本问题
**解决**：
```bash
# 清除npm缓存
npm cache clean --force

# 删除node_modules和package-lock.json
rm -rf node_modules package-lock.json

# 重新安装
npm install
```

---

## 九、总结

### 必须上传的核心文件
```
✅ public/（前端HTML、CSS、JS）
✅ server/（Express后端）
✅ scripts/（数据库脚本）
✅ api/（Vercel配置）
✅ package.json、package-lock.json
✅ vercel.json
✅ .gitignore
✅ .env.example
✅ README.md
✅ 部署文档（*.md）
```

### 必须排除的文件
```
❌ node_modules/
❌ .env
❌ data/
❌ uploads/
❌ *.log
❌ .DS_Store
❌ 测试脚本（*.bat、*.sh）
❌ 开发文档（可选排除）
```

### 验证规则
1. 本地npm install + npm run dev 成功
2. 克隆后能从零开始运行项目
3. 不依赖任何本地文件
4. 部署后网站功能正常

---

**按照本清单操作，可以确保项目正确上传到GitHub，并且能正常部署到Vercel。**
