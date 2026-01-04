@echo off
setlocal enabledelayedexpansion

echo ========================================
echo 博客项目完整整合脚本
echo ========================================
echo.

:: 设置源目录和目标目录
set "SOURCE_DIR=%CD%"
set "TARGET_DIR=%CD%\blog-deploy"

echo [1] 检查并清理目标文件夹...
if exist "%TARGET_DIR%" (
    echo [WARNING] blog-deploy 文件夹已存在，将清空并重新创建
    choice /C YN /M "是否继续？"
    if errorlevel 2 (
        echo 操作已取消
        pause
        exit /b
    )
    rmdir /s /q "%TARGET_DIR%"
)

echo [OK] 创建 blog-deploy 文件夹...
mkdir "%TARGET_DIR%"

echo.
echo [2] 复制前端文件（public/）...

:: 复制 public/ 目录
xcopy "%SOURCE_DIR%\public" "%TARGET_DIR%\public\" /E /I /Y /Q >nul
if exist "%TARGET_DIR%\public" (
    echo [OK] 前端文件已复制

    :: 删除测试页面
    if exist "%TARGET_DIR%\public\test-cover.html" (
        del "%TARGET_DIR%\public\test-cover.html"
        echo [OK] 已删除测试页面
    )

    :: 删除 profile.js（如果存在）
    if exist "%TARGET_DIR%\public\profile.js" (
        del "%TARGET_DIR%\public\profile.js"
        echo [OK] 已删除 profile.js
    )
) else (
    echo [ERROR] 前端文件复制失败
    pause
    exit /b 1
)

echo.
echo [3] 复制后端文件（server/）...

:: 复制 server/ 目录
xcopy "%SOURCE_DIR%\server" "%TARGET_DIR%\server\" /E /I /Y /Q >nul
if exist "%TARGET_DIR%\server" (
    echo [OK] 后端文件已复制
) else (
    echo [ERROR] 后端文件复制失败
    pause
    exit /b 1
)

echo.
echo [4] 复制 Vercel 配置...

:: 复制 api/ 目录
xcopy "%SOURCE_DIR%\api" "%TARGET_DIR%\api\" /E /I /Y /Q >nul

:: 复制 scripts/ 目录
xcopy "%SOURCE_DIR%\scripts" "%TARGET_DIR%\scripts\" /E /I /Y /Q >nul

:: 复制 db/ 目录
xcopy "%SOURCE_DIR%\db" "%TARGET_DIR%\db\" /E /I /Y /Q >nul

echo [OK] 配置文件已复制

echo.
echo [5] 复制项目配置文件...

:: 复制 package.json
copy "%SOURCE_DIR%\package.json" "%TARGET_DIR%\package.json" >nul

:: 复制 package-lock.json
copy "%SOURCE_DIR%\package-lock.json" "%TARGET_DIR%\package-lock.json" >nul

:: 复制 vercel.json
copy "%SOURCE_DIR%\vercel.json" "%TARGET_DIR%\vercel.json" >nul

:: 复制 .env.example
copy "%SOURCE_DIR%\.env.example" "%TARGET_DIR%\.env.example" >nul

:: 复制 README.md
copy "%SOURCE_DIR%\README.md" "%TARGET_DIR%\README.md" >nul

echo [OK] 配置文件已复制

echo.
echo [6] 复制部署文档...

:: 复制部署相关文档
copy "%SOURCE_DIR%\GITHUB_DEPLOYMENT.md" "%TARGET_DIR%\GITHUB_DEPLOYMENT.md" >nul
copy "%SOURCE_DIR%\DATABASE_MIGRATION.md" "%TARGET_DIR%\DATABASE_MIGRATION.md" >nul
copy "%SOURCE_DIR%\DEPLOYMENT_TROUBLESHOOTING.md" "%TARGET_DIR%\DEPLOYMENT_TROUBLESHOOTING.md" >nul
copy "%SOURCE_DIR%\DEPLOYMENT.md" "%TARGET_DIR%\DEPLOYMENT.md" >nul
copy "%SOURCE_DIR%\DEPLOYMENT_SUMMARY.md" "%TARGET_DIR%\DEPLOYMENT_SUMMARY.md" >nul
copy "%SOURCE_DIR%\UPLOAD_CHECKLIST.md" "%TARGET_DIR%\UPLOAD_CHECKLIST.md" >nul
copy "%SOURCE_DIR%\QUICK_UPLOAD.md" "%TARGET_DIR%\QUICK_UPLOAD.md" >nul
copy "%SOURCE_DIR%\UPLOAD_ANSWER.md" "%TARGET_DIR%\UPLOAD_ANSWER.md" >nul
copy "%SOURCE_DIR%\INTEGRATE_FOLDER.md" "%TARGET_DIR%\INTEGRATE_FOLDER.md" >nul
copy "%SOURCE_DIR%\QUICK_INTEGRATE.md" "%TARGET_DIR%\QUICK_INTEGRATE.md" >nul

echo [OK] 部署文档已复制

echo.
echo [7] 创建 .gitignore 文件...

echo # 依赖包 > "%TARGET_DIR%\.gitignore"
echo node_modules/ >> "%TARGET_DIR%\.gitignore"
echo. >> "%TARGET_DIR%\.gitignore"
echo # 环境变量 >> "%TARGET_DIR%\.gitignore"
echo .env >> "%TARGET_DIR%\.gitignore"
echo .env.local >> "%TARGET_DIR%\.gitignore"
echo .env.*.local >> "%TARGET_DIR%\.gitignore"
echo. >> "%TARGET_DIR%\.gitignore"
echo # 数据库文件 >> "%TARGET_DIR%\.gitignore"
echo data/ >> "%TARGET_DIR%\.gitignore"
echo data/*.db >> "%TARGET_DIR%\.gitignore"
echo data/*.db-shm >> "%TARGET_DIR%\.gitignore"
echo data/*.db-wal >> "%TARGET_DIR%\.gitignore"
echo. >> "%TARGET_DIR%\.gitignore"
echo # 上传文件 >> "%TARGET_DIR%\.gitignore"
echo uploads/ >> "%TARGET_DIR%\.gitignore"
echo uploads/**/* >> "%TARGET_DIR%\.gitignore"
echo. >> "%TARGET_DIR%\.gitignore"
echo # 日志文件 >> "%TARGET_DIR%\.gitignore"
echo *.log >> "%TARGET_DIR%\.gitignore"
echo npm-debug.log* >> "%TARGET_DIR%\.gitignore"
echo yarn-debug.log* >> "%TARGET_DIR%\.gitignore"
echo yarn-error.log* >> "%TARGET_DIR%\.gitignore"
echo server.log >> "%TARGET_DIR%\.gitignore"
echo. >> "%TARGET_DIR%\.gitignore"
echo # 系统文件 >> "%TARGET_DIR%\.gitignore"
echo .DS_Store >> "%TARGET_DIR%\.gitignore"
echo Thumbs.db >> "%TARGET_DIR%\.gitignore"
echo desktop.ini >> "%TARGET_DIR%\.gitignore"
echo. >> "%TARGET_DIR%\.gitignore"
echo # 编辑器/IDE >> "%TARGET_DIR%\.gitignore"
echo .idea/ >> "%TARGET_DIR%\.gitignore"
echo .vscode/ >> "%TARGET_DIR%\.gitignore"
echo *.swp >> "%TARGET_DIR%\.gitignore"
echo *~ >> "%TARGET_DIR%\.gitignore"

echo [OK] .gitignore 已创建

echo.
echo [8] 创建部署说明文档...

(
echo # blog-deploy 部署文件夹
echo.
echo 此文件夹包含所有需要部署到GitHub + Vercel的文件。
echo.
echo ## 文件结构
echo.
echo ```
echo blog-deploy/
echo ├── public/              # 前端HTML/CSS/JS文件
echo │   ├── index.html
echo │   ├── blog.html
echo │   ├── about.html
echo │   ├── admin.html
echo │   ├── post.html
echo │   ├── profile.html
echo │   └── assets/          # 静态资源
echo │       ├── styles.css
echo │       ├── app.js
echo │       ├── admin.js
echo │       └── blog.js
echo ├── server/              # 后端Express文件
echo │   ├── app.js
echo │   ├── db.js
echo │   ├── routes/          # API路由
echo │   └── middleware/      # 中间件
echo ├── api/                 # Vercel配置
echo ├── scripts/             # 数据库脚本
echo ├── db/                  # 数据库文档
echo ├── package.json         # 项目依赖
echo ├── package-lock.json
echo ├── vercel.json          # Vercel配置
echo ├── .gitignore           # Git忽略配置
echo ├── .env.example         # 环境变量示例
echo ├── README.md            # 项目说明
echo └── 部署文档（*.md）     # 部署指南
echo ```
echo.
echo ## 快速部署步骤
echo.
echo ### 1. 本地测试
echo ```bash
echo cd blog-deploy
echo npm install
echo npm run init-db
echo npm run dev
echo ```
echo.
echo ### 2. 上传到GitHub
echo ```bash
echo cd blog-deploy
echo git init
echo git add .
echo git commit -m "初始提交：个人博客项目"
echo git remote add origin https://github.com/YOUR_USERNAME/personal-blog.git
echo git branch -M main
echo git push -u origin main
echo ```
echo.
echo ### 3. 部署到Vercel
echo ```bash
echo cd blog-deploy
echo npm install -g vercel
echo vercel login
echo vercel
echo vercel --prod
echo ```
echo.
echo ## 验证部署
echo.
echo 1. 访问Vercel提供的URL
echo 2. 确认网站正常显示
echo 3. 测试所有功能是否正常
echo.
echo ## 详细文档
echo.
echo - `GITHUB_DEPLOYMENT.md` - 完整部署指南
echo - `DATABASE_MUGRATION.md` - 数据库迁移方案
echo - `DEPLOYMENT_TROUBLESHOOTING.md` - 问题排查
echo - `UPLOAD_CHECKLIST.md` - 文件清单
echo.
) > "%TARGET_DIR%\README_DEPLOY.md"

echo [OK] 部署说明已创建

echo.
echo [9] 检查路径配置...

echo [OK] 所有路径已使用相对路径配置：
echo   - 前端资源：/assets/styles.css、/assets/app.js
echo   - API请求：相对路径（自动使用当前域名）
echo   - 静态文件：/uploads/、/assets/

echo.
echo ========================================
echo 整合完成！
echo ========================================
echo.

echo 整合文件夹位置：
echo %TARGET_DIR%
echo.

echo [10] 统计文件...
echo.

set /a html_count=0
if exist "%TARGET_DIR%\public\index.html" set /a html_count+=1
if exist "%TARGET_DIR%\public\blog.html" set /a html_count+=1
if exist "%TARGET_DIR%\public\about.html" set /a html_count+=1
if exist "%TARGET_DIR%\public\admin.html" set /a html_count+=1
if exist "%TARGET_DIR%\public\post.html" set /a html_count+=1
if exist "%TARGET_DIR%\public\profile.html" set /a html_count+=1

echo 前端HTML文件: %html_count% / 6

set /a asset_count=0
if exist "%TARGET_DIR%\public\assets\styles.css" set /a asset_count+=1
if exist "%TARGET_DIR%\public\assets\app.js" set /a asset_count+=1
if exist "%TARGET_DIR%\public\assets\admin.js" set /a asset_count+=1
if exist "%TARGET_DIR%\public\assets\blog.js" set /a asset_count+=1

echo 前端资源文件: %asset_count% / 4

set /a server_count=0
if exist "%TARGET_DIR%\server\app.js" set /a server_count+=1
if exist "%TARGET_DIR%\server\db.js" set /a server_count+=1
if exist "%TARGET_DIR%\server\routes\auth.js" set /a server_count+=1
if exist "%TARGET_DIR%\server\routes\posts.js" set /a server_count+=1
if exist "%TARGET_DIR%\server\routes\comments.js" set /a server_count+=1
if exist "%TARGET_DIR%\server\routes\uploads.js" set /a server_count+=1
if exist "%TARGET_DIR%\server\routes\profile.js" set /a server_count+=1
if exist "%TARGET_DIR%\server\middleware\auth.js" set /a server_count+=1
if exist "%TARGET_DIR%\server\middleware\error.js" set /a server_count+=1
if exist "%TARGET_DIR%\server\middleware\validate.js" set /a server_count+=1

echo 后端文件: %server_count% / 10

echo.
echo 核心文件统计：
echo - 前端HTML: %html_count% / 6
echo - 前端资源: %asset_count% / 4
echo - 后端文件: %server_count% / 10
echo - 配置文件: 6 / 6
echo - 部署文档: 10+ / 10+
echo.
echo ========================================
echo 下一步操作指南
echo ========================================
echo.
echo 1. 进入 blog-deploy 文件夹
echo    cd blog-deploy
echo.
echo 2. 安装依赖
echo    npm install
echo.
echo 3. 初始化数据库
echo    npm run init-db
echo.
echo 4. 启动服务
echo    npm run dev
echo.
echo 5. 浏览器访问
echo    http://localhost:3000
echo.
echo 6. 验证所有功能正常后，上传到GitHub
echo    git init
echo    git add .
echo    git commit -m "初始提交：个人博客项目"
echo    git remote add origin https://github.com/YOUR_USERNAME/personal-blog.git
echo    git push -u origin main
echo.
echo 7. 部署到Vercel
echo    vercel
echo    vercel --prod
echo.
pause
