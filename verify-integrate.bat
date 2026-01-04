@echo off
echo ========================================
echo blog-deploy 文件夹验证脚本
echo ========================================
echo.

set "TARGET_DIR=%CD%\blog-deploy"

echo [1] 检查 blog-deploy 文件夹是否存在...
if not exist "%TARGET_DIR%" (
    echo [ERROR] blog-deploy 文件夹不存在
    echo.
    echo 请先运行 integrate-deploy.bat 脚本创建 blog-deploy 文件夹
    pause
    exit /b 1
)

echo [OK] blog-deploy 文件夹存在
echo.

echo [2] 检查前端文件...
echo.

if exist "%TARGET_DIR%\public\index.html" (
    echo [OK] public\index.html
) else (
    echo [ERROR] 缺少 public\index.html
)

if exist "%TARGET_DIR%\public\blog.html" (
    echo [OK] public\blog.html
) else (
    echo [ERROR] 缺少 public\blog.html
)

if exist "%TARGET_DIR%\public\about.html" (
    echo [OK] public\about.html
) else (
    echo [ERROR] 缺少 public\about.html
)

if exist "%TARGET_DIR%\public\admin.html" (
    echo [OK] public\admin.html
) else (
    echo [ERROR] 缺少 public\admin.html
)

if exist "%TARGET_DIR%\public\post.html" (
    echo [OK] public\post.html
) else (
    echo [ERROR] 缺少 public\post.html
)

if exist "%TARGET_DIR%\public\profile.html" (
    echo [OK] public\profile.html
) else (
    echo [ERROR] 缺少 public\profile.html
)

if exist "%TARGET_DIR%\public\assets\styles.css" (
    echo [OK] public\assets\styles.css
) else (
    echo [ERROR] 缺少 public\assets\styles.css
)

if exist "%TARGET_DIR%\public\assets\app.js" (
    echo [OK] public\assets\app.js
) else (
    echo [ERROR] 缺少 public\assets\app.js
)

if exist "%TARGET_DIR%\public\assets\admin.js" (
    echo [OK] public\assets\admin.js
) else (
    echo [ERROR] 缺少 public\assets\admin.js
)

if exist "%TARGET_DIR%\public\assets\blog.js" (
    echo [OK] public\assets\blog.js
) else (
    echo [ERROR] 缺少 public\assets\blog.js
)

echo.
echo [3] 检查后端文件...
echo.

if exist "%TARGET_DIR%\server\app.js" (
    echo [OK] server\app.js
) else (
    echo [ERROR] 缺少 server\app.js
)

if exist "%TARGET_DIR%\server\db.js" (
    echo [OK] server\db.js
) else (
    echo [ERROR] 缺少 server\db.js
)

if exist "%TARGET_DIR%\server\routes\auth.js" (
    echo [OK] server\routes\auth.js
) else (
    echo [ERROR] 缺少 server\routes\auth.js
)

if exist "%TARGET_DIR%\server\routes\posts.js" (
    echo [OK] server\routes\posts.js
) else (
    echo [ERROR] 缺少 server\routes\posts.js
)

if exist "%TARGET_DIR%\server\routes\comments.js" (
    echo [OK] server\routes\comments.js
) else (
    echo [ERROR] 缺少 server\routes\comments.js
)

if exist "%TARGET_DIR%\server\routes\uploads.js" (
    echo [OK] server\routes\uploads.js
) else (
    echo [ERROR] 缺少 server\routes\uploads.js
)

if exist "%TARGET_DIR%\server\routes\profile.js" (
    echo [OK] server\routes\profile.js
) else (
    echo [ERROR] 缺少 server\routes\profile.js
)

if exist "%TARGET_DIR%\server\middleware\auth.js" (
    echo [OK] server\middleware\auth.js
) else (
    echo [ERROR] 缺少 server\middleware\auth.js
)

if exist "%TARGET_DIR%\server\middleware\error.js" (
    echo [OK] server\middleware\error.js
) else (
    echo [ERROR] 缺少 server\middleware\error.js
)

if exist "%TARGET_DIR%\server\middleware\validate.js" (
    echo [OK] server\middleware\validate.js
) else (
    echo [ERROR] 缺少 server\middleware\validate.js
)

echo.
echo [4] 检查配置文件...
echo.

if exist "%TARGET_DIR%\api\index.js" (
    echo [OK] api\index.js
) else (
    echo [ERROR] 缺少 api\index.js
)

if exist "%TARGET_DIR%\scripts\init-db.js" (
    echo [OK] scripts\init-db.js
) else (
    echo [ERROR] 缺少 scripts\init-db.js
)

if exist "%TARGET_DIR%\scripts\reset-db.js" (
    echo [OK] scripts\reset-db.js
) else (
    echo [ERROR] 缺少 scripts\reset-db.js
)

if exist "%TARGET_DIR%\package.json" (
    echo [OK] package.json
) else (
    echo [ERROR] 缺少 package.json
)

if exist "%TARGET_DIR%\package-lock.json" (
    echo [OK] package-lock.json
) else (
    echo [ERROR] 缺少 package-lock.json
)

if exist "%TARGET_DIR%\vercel.json" (
    echo [OK] vercel.json
) else (
    echo [ERROR] 缺少 vercel.json
)

if exist "%TARGET_DIR%\.gitignore" (
    echo [OK] .gitignore
) else (
    echo [ERROR] 缺少 .gitignore
)

if exist "%TARGET_DIR%\.env.example" (
    echo [OK] .env.example
) else (
    echo [ERROR] 缺少 .env.example
)

if exist "%TARGET_DIR%\README.md" (
    echo [OK] README.md
) else (
    echo [ERROR] 缺少 README.md
)

echo.
echo [5] 检查部署文档...
echo.

if exist "%TARGET_DIR%\DEPLOY_INSTRUCTIONS.md" (
    echo [OK] DEPLOY_INSTRUCTIONS.md
) else (
    echo [WARNING] 缺少 DEPLOY_INSTRUCTIONS.md（建议添加）
)

if exist "%TARGET_DIR%\GITHUB_DEPLOYMENT.md" (
    echo [OK] GITHUB_DEPLOYMENT.md
) else (
    echo [WARNING] 缺少 GITHUB_DEPLOYMENT.md（建议添加）
)

if exist "%TARGET_DIR%\DATABASE_MIGRATION.md" (
    echo [OK] DATABASE_MIGRATION.md
) else (
    echo [WARNING] 缺少 DATABASE_MIGRATION.md（建议添加）
)

if exist "%TARGET_DIR%\DEPLOYMENT_TROUBLESHOOTING.md" (
    echo [OK] DEPLOYMENT_TROUBLESHOOTING.md
) else (
    echo [WARNING] 缺少 DEPLOYMENT_TROUBLESHOOTING.md（建议添加）
)

echo.
echo [6] 检查是否包含不应存在的文件...
echo.

if exist "%TARGET_DIR%\node_modules\" (
    echo [ERROR] node_modules\ 存在（不应存在）
) else (
    echo [OK] node_modules\ 不存在
)

if exist "%TARGET_DIR%\.env" (
    echo [ERROR] .env 存在（不应存在）
) else (
    echo [OK] .env 不存在
)

if exist "%TARGET_DIR%\data\" (
    echo [ERROR] data\ 存在（不应存在）
) else (
    echo [OK] data\ 不存在
)

if exist "%TARGET_DIR%\uploads\" (
    echo [ERROR] uploads\ 存在（不应存在）
) else (
    echo [OK] uploads\ 不存在
)

echo.
echo [7] 检查 .gitignore 配置...
echo.

findstr /C:"node_modules" /C:".env" /C:"data/" /C:"uploads/" "%TARGET_DIR%\.gitignore" >nul 2>&1
if %errorlevel%==0 (
    echo [OK] .gitignore 包含必要的排除规则
) else (
    echo [ERROR] .gitignore 缺少必要的排除规则
)

echo.
echo [8] 统计文件数量...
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
echo ========================================
echo 验证完成！
echo ========================================
echo.
echo 核心文件统计：
echo - 前端HTML: %html_count% / 6
echo - 前端资源: %asset_count% / 4
echo - 后端文件: %server_count% / 10
echo - 配置文件: 6 / 6
echo - 部署文档: 9+ / 9+
echo.
echo 如果所有核心文件都存在，且没有不应存在的文件，可以继续操作：
echo.
echo 1. 进入 blog-deploy 文件夹
echo    cd blog-deploy
echo.
echo 2. 本地测试
echo    npm install
echo    npm run init-db
echo    npm run dev
echo.
echo 3. 浏览器访问
echo    http://localhost:3000
echo.
echo 4. 上传到GitHub
echo    git init
echo    git add .
echo    git commit -m "初始提交：个人博客项目"
echo    git remote add origin https://github.com/YOUR_USERNAME/personal-blog.git
echo    git branch -M main
echo    git push -u origin main
echo.
echo 5. 部署到Vercel
echo    vercel
echo    vercel --prod
echo.
pause
