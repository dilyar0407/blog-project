# 博客项目GitHub + Vercel 完整部署指南

## 前置准备

### 1. 所需账号
- [GitHub账号](https://github.com/)（免费）
- [Vercel账号](https://vercel.com/)（免费，建议使用GitHub账号直接登录）

### 2. 本地环境检查
确保已安装：
- Node.js（建议v18+）
- Git
- npm（Node.js自带）

检查命令：
```bash
node --version
git --version
npm --version
```

---

## 一、本地代码准备

### 步骤1：清理项目文件
确保`.gitignore`已配置，避免上传不必要文件。

当前`.gitignore`内容：
```
node_modules/
.env
data/
uploads/

.DS_Store
```

确认无误后继续。

### 步骤2：测试本地运行
```bash
# 进入项目目录
cd c:/Users/ASUS/CodeBuddy/个人网站

# 安装依赖（如果未安装）
npm install

# 初始化数据库（首次运行需要）
npm run init-db

# 启动本地服务器
npm run dev
```

浏览器访问 http://localhost:3000 确认功能正常。

### 步骤3：停止本地服务器
按 `Ctrl+C` 停止服务器。

---

## 二、上传代码到GitHub

### 步骤1：创建GitHub仓库
1. 登录GitHub
2. 点击右上角 `+` → `New repository`
3. 填写仓库信息：
   - Repository name: `personal-blog`（或其他名称）
   - Description: `个人博客项目`
   - Public/Private: 选择 Public（公开）或 Private（私有）
4. 勾选 `Add a README file`
5. 点击 `Create repository`

### 步骤2：初始化Git仓库
```bash
# 进入项目目录
cd c:/Users/ASUS/CodeBuddy/个人网站

# 初始化Git仓库
git init

# 添加所有文件到暂存区
git add .

# 提交更改
git commit -m "初始提交：个人博客项目"
```

### 步骤3：连接远程仓库并推送
```bash
# 添加远程仓库（替换 YOUR_USERNAME 为你的GitHub用户名）
git remote add origin https://github.com/YOUR_USERNAME/personal-blog.git

# 推送代码到GitHub
git branch -M main
git push -u origin main
```

如果遇到认证问题，需要配置GitHub Personal Access Token：
1. GitHub → Settings → Developer settings → Personal access tokens → Tokens (classic)
2. Generate new token → 选择 `repo` 权限
3. 复制token
4. 推送时使用token作为密码

### 步骤4：确认代码上传成功
访问GitHub仓库页面，确认所有文件已上传。

---

## 三、部署到Vercel

### 方案A：使用Vercel CLI（推荐）

#### 步骤1：安装Vercel CLI
```bash
npm install -g vercel
```

#### 步骤2：登录Vercel
```bash
vercel login
```
根据提示选择使用GitHub账号登录。

#### 步骤3：部署项目
```bash
# 在项目根目录执行
cd c:/Users/ASUS/CodeBuddy/个人网站
vercel
```

按照提示操作：
```
? Set up and deploy "~/个人网站"? [Y/n] Y
? Which scope do you want to deploy to? Your Username
? Link to existing project? [y/N] N
? What's your project's name? personal-blog
? In which directory is your code located? ./
? Want to override the settings? [y/N] N
```

等待部署完成，Vercel会提供一个预览URL，例如：
```
✅ Preview: https://personal-blog-xxx.vercel.app
```

#### 步骤4：正式部署
```bash
vercel --prod
```

部署成功后，你会得到正式访问地址：
```
✅ Production: https://personal-blog.vercel.app
```

---

### 方案B：使用Vercel网站（可视化操作）

#### 步骤1：连接GitHub仓库
1. 访问 [Vercel官网](https://vercel.com/)
2. 使用GitHub账号登录
3. 点击 `Add New` → `Project`
4. 在 `Import Git Repository` 中找到你的 `personal-blog` 仓库
5. 点击 `Import`

#### 步骤2：配置项目
- Project Name: `personal-blog`（自动填充）
- Framework Preset: `Other`
- Root Directory: `.`
- Build Command: 留空
- Output Directory: 留空

点击 `Deploy`

#### 步骤3：等待部署
Vercel会自动构建和部署项目，通常需要1-3分钟。

#### 步骤4：访问网站
部署成功后，点击访问地址，例如：
```
https://personal-blog.vercel.app
```

---

## 四、配置数据库（可选）

### 快速测试部署（使用SQLite）
默认配置下，Vercel会使用内存SQLite数据库，适合快速测试。

**注意**：
- 每次部署或重新部署，数据会重置
- 适合演示和测试，不适合生产环境

### 生产环境部署（使用PostgreSQL）

#### 步骤1：添加Vercel Postgres
1. 在Vercel项目页面，点击 `Storage` 标签
2. 点击 `Create Database` → `Postgres`
3. 选择区域（建议选择Hong Kong或Singapore）
4. 点击 `Continue` → `Create`

#### 步骤2：获取数据库连接
在Vercel Postgres页面，复制 `DATABASE_URL`。

#### 步骤3：配置环境变量
1. 在Vercel项目页面，点击 `Settings` → `Environment Variables`
2. 添加以下环境变量：
   - Name: `DATABASE_URL`
   - Value: 粘贴刚才复制的连接字符串
3. 点击 `Save`

#### 步骤4：修改代码（参考 `DATABASE_MIGRATION.md`）
按照数据库迁移指南修改代码。

#### 步骤5：重新部署
```bash
vercel --prod
```

---

## 五、验证部署

### 访问网站
打开浏览器，访问你的Vercel部署地址，例如：
```
https://personal-blog.vercel.app
```

### 功能检查清单
- [ ] 主页正常显示
- [ ] 导航栏跳转正常（主页 → 博客 → 关于我 → 后台）
- [ ] 博客列表页面正常显示
- [ ] 博客分类功能正常
- [ ] 后台登录功能正常
- [ ] 个人信息编辑功能正常
- [ ] 页面样式正常（深色主题）

---

## 六、域名绑定（可选）

### 步骤1：准备域名
如果你有自己的域名，可以绑定到Vercel项目。

### 步骤2：在Vercel添加域名
1. 在Vercel项目页面，点击 `Settings` → `Domains`
2. 输入你的域名，例如 `www.yourdomain.com`
3. 点击 `Add`

### 步骤3：配置DNS
根据Vercel提示，在你的域名DNS管理中添加记录：
- Type: `CNAME`
- Name: `www`
- Value: `cname.vercel-dns.com`

### 步骤4：等待生效
DNS生效通常需要几分钟到几小时。

---

## 七、更新网站内容

### 本地修改
```bash
# 1. 在本地修改代码
# 2. 提交更改
git add .
git commit -m "更新内容"
git push
```

### 自动部署
Vercel会自动检测GitHub仓库的更新，并重新部署。

或者手动触发部署：
```bash
vercel --prod
```

---

## 八、监控和管理

### Vercel管理面板
访问 [Vercel Dashboard](https://vercel.com/dashboard) 可以：
- 查看部署历史
- 查看访问日志
- 查看错误日志
- 配置环境变量
- 管理数据库

### 查看日志
```bash
vercel logs
```

---

## 九、常见问题解决

详见 `DEPLOYMENT_TROUBLESHOOTING.md`

---

## 十、项目文件结构说明

```
个人网站/
├── api/                    # Vercel Serverless Functions入口
│   └── index.js           # 函数入口文件
├── public/                # 前端静态文件
│   ├── index.html         # 主页
│   ├── blog.html          # 博客列表页
│   ├── about.html         # 关于我页
│   ├── admin.html         # 后台管理页
│   ├── post.html          # 博客详情页
│   ├── profile.html       # 个人信息页
│   └── assets/            # 静态资源
│       ├── styles.css     # 样式文件
│       ├── app.js         # 公共JS
│       ├── admin.js       # 后台JS
│       └── blog.js        # 博客JS
├── server/                # 后端代码
│   ├── app.js             # Express应用入口
│   ├── db.js              # 数据库连接
│   ├── routes/            # API路由
│   └── middleware/        # 中间件
├── scripts/               # 脚本文件
├── vercel.json           # Vercel配置文件
├── package.json          # 项目依赖
├── .gitignore            # Git忽略文件
└── README.md             # 项目说明
```

---

## 快速命令参考

```bash
# 本地开发
npm run dev

# 初始化数据库
npm run init-db

# 重置数据库
npm run reset-db

# Git操作
git add .
git commit -m "描述信息"
git push

# Vercel部署
vercel              # 预览部署
vercel --prod       # 生产部署
vercel logs         # 查看日志
```

---

## 下一步

恭喜！你的博客项目已成功部署到Vercel。

接下来你可以：
1. 自定义域名（绑定自己的域名）
2. 优化SEO（添加meta标签、sitemap）
3. 增加功能（评论系统、点赞等）
4. 优化性能（图片压缩、CDN等）

如有问题，请查看 `DEPLOYMENT_TROUBLESHOOTING.md` 或提交Issue。
