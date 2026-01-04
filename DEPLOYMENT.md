# Vercel 部署说明

## 1. 数据库选择
本项目当前使用SQLite（本地文件数据库），部署到Vercel需要替换为托管数据库。

推荐方案：
- **Vercel Postgres**（推荐）：Vercel官方PostgreSQL服务，免费5GB
- **Neon**：Serverless PostgreSQL，免费0.5GB
- **Supabase**：开源PostgreSQL服务，免费500MB

## 2. 文件存储方案
当前uploads目录存储在本地，部署后需要使用云存储：

推荐方案：
- **Vercel Blob**：Vercel官方对象存储，免费500MB
- **Cloudinary**：图片优化和托管，免费25GB
- **AWS S3**：Amazon对象存储，免费5GB

## 3. 环境变量
在Vercel项目中配置以下环境变量：

```
DATABASE_URL=postgresql://...
JWT_SECRET=your-secret-key-change-in-production
UPLOAD_PROVIDER=vercel-blob  # 或 cloudinary
BLOB_READ_WRITE_TOKEN=your-vercel-blob-token
CLOUDINARY_CLOUD_NAME=your-cloud-name
CLOUDINARY_API_KEY=your-api-key
CLOUDINARY_API_SECRET=your-api-secret
```

## 4. 部署步骤

### 步骤1：连接Vercel
```bash
# 安装Vercel CLI
npm install -g vercel

# 登录Vercel
vercel login

# 初始化项目
vercel
```

### 步骤2：配置数据库
1. 在Vercel项目中添加Vercel Postgres
2. 获取数据库连接字符串（DATABASE_URL）
3. 在项目Settings > Environment Variables中添加

### 步骤3：配置文件存储
1. 在Vercel项目中添加Vercel Blob
2. 获取BLOB_READ_WRITE_TOKEN
3. 在环境变量中添加

### 步骤4：部署
```bash
# 部署到Vercel
vercel --prod
```

## 5. 注意事项
- Serverless函数有超时限制（默认10秒）
- 免费套餐有一定并发限制
- 数据库连接需要使用连接池
- 文件上传大小限制（默认4.5MB）
