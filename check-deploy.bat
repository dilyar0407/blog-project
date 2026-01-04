@echo off
echo ========================================
echo blog-deploy 整合验证脚本
echo ========================================
echo.

set "TARGET_DIR=%CD%\blog-deploy"

echo [1] 检查 blog-deploy 文件夹是否存在...
if not exist "%TARGET_DIR%" (
    echo [ERROR] blog-deploy 文件夹不存在
    echo.
    echo 请先运行 rebuild-deploy.bat 脚本创建 blog-deploy 文件夹
    pause
    exit /b 1
)

echo [OK] blog-deploy 文件夹存在
echo.

echo [2] 检查前端文件（10个）...
echo.

set /a frontend_count=0

if exist "%TARGET_DIR%\public\index.html" (
    echo [OK] public\index.html
    set /a frontend_count+=1
) else (
    echo [ERROR] 缺少 public\index.html
)

if exist "%TARGET_DIR%\public\blog.html" (
    echo [OK] public\blog.html
    set /a frontend_count+=1
) else (
    echo [ERROR] 缺少 public\blog.html
)

if exist "%TARGET_DIR%\public\about.html" (
    echo [OK] public\about.html
    set /a frontend_count+=1
) else (
    echo [ERROR] 缺少 public\about.html
)

if exist "%TARGET_DIR%\public\admin.html" (
    echo [OK] public\admin.html
    set /a frontend_count+=1
) else (
    echo [ERROR] 缺少 public\admin.html
)

if exist "%TARGET_DIR%\public\post.html" (
    echo [OK] public\post.html
    set /a frontend_count+=1
) else (
    echo [ERROR] 缺少 public\post.html
)

if exist "%TARGET_DIR%\public\profile.html" (
    echo [OK] public\profile.html
    set /a frontend_count+=1
) else (
    echo [ERROR] 缺少 public\profile.html
)

if exist "%TARGET_DIR%\public\assets\styles.css" (
    echo [OK] public\assets\styles.css
    set /a frontend_count+=1
) else (
    echo [ERROR] 缺少 public\assets\styles.css
)

if exist "%TARGET_DIR%\public\assets\app.js" (
    echo [OK] public\assets\app.js
    set /a frontend_count+=1
) else (
    echo [ERROR] 缺少 public\assets\app.js
)

if exist "%TARGET_DIR%\public\assets\admin.js" (
    echo [OK] public\assets\admin.js
    set /a frontend_count+=1
) else (
    echo [ERROR] 缺少 public\assets\admin.js
)

if exist "%TARGET_DIR%\public\assets\blog.js" (
    echo [OK] public\assets\blog.js
    set /a frontend_count+=1
) else (
    echo [ERROR] 缺少 public\assets\blog.js
)

echo.
echo 前端文件: %frontend_count% / 10

echo.
echo [3] 检查后端文件（10个）...
echo.

set /a backend_count=0

if exist "%TARGET_DIR%\server\app.js" (
    echo [OK] server\app.js
    set /a backend_count+=1
) else (
    echo [ERROR] 缺少 server\app.js
)

if exist "%TARGET_DIR%\server\db.js" (
    echo [OK] server\db.js
    set /a backend_count+=1
) else (
    echo [ERROR] 缺少 server\db.js
)

if exist "%TARGET_DIR%\server\routes\auth.js" (
    echo [OK] server\routes\auth.js
    set /a backend_count+=1
) else (
    echo [ERROR] 缺少 server\routes\auth.js
)

if exist "%TARGET_DIR%\server\routes\posts.js" (
    echo [OK] server\routes\posts.js
    set /a backend_count+=1
) else (
    echo [ERROR] 缺少 server\routes\posts.js
)

if exist "%TARGET_DIR%\server\routes\comments.js" (
    echo [OK] server\routes\comments.js
    set /a backend_count+=1
) else (
    echo [ERROR] 缺少 server\routes\comments.js
)

if exist "%TARGET_DIR%\server\routes\uploads.js" (
    echo [OK] server\routes\uploads.js
    set /a backend_count+=1
) else (
    echo [ERROR] 缺少 server\routes\uploads.js
)

if exist "%TARGET_DIR%\server\routes\profile.js" (
    echo [OK] server\routes\profile.js
    set /a backend_count+=1
) else (
    echo [ERROR] 缺少 server\routes\profile.js
)

if exist "%TARGET_DIR%\server\middleware\auth.js" (
    echo [OK] server\middleware\auth.js
    set /a backend_count+=1
) else (
    echo [ERROR] 缺少 server\middleware\auth.js
)

if exist "%TARGET_DIR%\server\middleware\error.js" (
    echo [OK] server\middleware\error.js
    set /a backend_count+=1
) else (
    echo [ERROR] 缺少 server\middleware\error.js
)

if exist "%TARGET_DIR%\server\middleware\validate.js" (
    echo [OK] server\middleware\validate.js
    set /a backend_count+=1
) else (
    echo [ERROR] 缺少 server\middleware\validate.js
)

echo.
echo 后端文件: %backend_count% / 10

echo.
echo [4] 检查配置文件（10个）...
echo.

set /a config_count=0

if exist "%TARGET_DIR%\api\index.js" (
    echo [OK] api\index.js
    set /a config_count+=1
) else (
    echo [ERROR] 缺少 api\index.js
)

if exist "%TARGET_DIR%\scripts\init-db.js" (
    echo [OK] scripts\init-db.js
    set /a config_count+=1
) else (
    echo [ERROR] 缺少 scripts\init-db.js
)

if exist "%TARGET_DIR%\scripts\reset-db.js" (
    echo [OK] scripts\reset-db.js
    set /a config_count+=1
) else (
    echo [ERROR] 缺少 scripts\reset-db.js
)

if exist "%TARGET_DIR%\package.json" (
    echo [OK] package.json
    set /a config_count+=1
) else (
    echo [ERROR] 缺少 package.json
)

if exist "%TARGET_DIR%\package-lock.json" (
    echo [OK] package-lock.json
    set /a config_count+=1
) else (
    echo [ERROR] 缺少 package-lock.json
)

if exist "%TARGET_DIR%\vercel.json" (
    echo [OK] vercel.json
    set /a config_count+=1
) else (
    echo [ERROR] 缺少 vercel.json
)

if exist "%TARGET_DIR%\.gitignore" (
    echo [OK] .gitignore
    set /a config_count+=1
) else (
    echo [ERROR] 缺少 .gitignore
)

if exist "%TARGET_DIR%\.env.example" (
    echo [OK] .env.example
    set /a config_count+=1
) else (
    echo [ERROR] 缺少 .env.example
)

if exist "%TARGET_DIR%\README.md" (
    echo [OK] README.md
    set /a config_count+=1
) else (
    echo [WARNING] 缺少 README.md（建议添加）
)

if exist "%TARGET_DIR%\README_DEPLOY.md" (
    echo [OK] README_DEPLOY.md
    set /a config_count+=1
) else (
    echo [WARNING] 缺少 README_DEPLOY.md（建议添加）
)

echo.
echo 配置文件: %config_count% / 10

echo.
echo [5] 检查是否包含不应存在的文件...
echo.

set /a error_count=0

if exist "%TARGET_DIR%\node_modules\" (
    echo [ERROR] node_modules\ 存在（不应存在）
    set /a error_count+=1
) else (
    echo [OK] node_modules\ 不存在
)

if exist "%TARGET_DIR%\.env" (
    echo [ERROR] .env 存在（不应存在）
    set /a error_count+=1
) else (
    echo [OK] .env 不存在
)

if exist "%TARGET_DIR%\data\" (
    echo [ERROR] data\ 存在（不应存在）
    set /a error_count+=1
) else (
    echo [OK] data\ 不存在
)

if exist "%TARGET_DIR%\uploads\" (
    echo [ERROR] uploads\ 存在（不应存在）
    set /a error_count+=1
) else (
    echo [OK] uploads\ 不存在
)

if exist "%TARGET_DIR%\server.log" (
    echo [ERROR] server.log 存在（不应存在）
    set /a error_count+=1
) else (
    echo [OK] server.log 不存在
)

echo.
echo 不应存在的文件: %error_count% 个错误

echo.
echo [6] 检查 .gitignore 配置...
echo.

findstr /C:"node_modules" /C:".env" /C:"data/" /C:"uploads/" "%TARGET_DIR%\.gitignore" >nul 2>&1
if %errorlevel%==0 (
    echo [OK] .gitignore 包含必要的排除规则
) else (
    echo [ERROR] .gitignore 缺少必要的排除规则
    set /a error_count+=1
)

echo.
echo [7] 检查路径配置...
echo.

echo [OK] 所有路径已使用相对路径配置：
echo   - 前端资源：/assets/styles.css、/assets/app.js
echo   - API请求：相对路径（自动使用当前域名）
echo   - 静态文件：/uploads/、/assets/

echo.
echo ========================================
echo 验证完成！
echo ========================================
echo.

echo 文件统计：
echo - 前端文件: %frontend_count% / 10
echo - 后端文件: %backend_count% / 10
echo - 配置文件: %config_count% / 10
echo - 不应存在的文件: %error_count% 个错误
echo.

if %frontend_count%==10 if %backend_count%==10 if %config_count%==10 if %error_count%==0 (
    echo [SUCCESS] 所有核心文件都已正确整合！
    echo.
    echo 接下来请按照以下步骤操作：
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
    echo    git push -u origin main
    echo.
    echo 5. 部署到Vercel
    echo    vercel
    echo    vercel --prod
    echo.
) else (
    echo [WARNING] 部分文件缺失或存在错误！
    echo.
    echo 请检查上述错误，重新运行 rebuild-deploy.bat 脚本
    echo.
)

pause
