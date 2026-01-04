@echo off
echo ========================================
echo 博客项目上传前验证脚本
echo ========================================
echo.

echo [1] 检查核心文件是否存在...
echo.

if exist "public\index.html" (
    echo [OK] public\index.html
) else (
    echo [ERROR] 缺少 public\index.html
)

if exist "public\blog.html" (
    echo [OK] public\blog.html
) else (
    echo [ERROR] 缺少 public\blog.html
)

if exist "public\about.html" (
    echo [OK] public\about.html
) else (
    echo [ERROR] 缺少 public\about.html
)

if exist "public\admin.html" (
    echo [OK] public\admin.html
) else (
    echo [ERROR] 缺少 public\admin.html
)

if exist "public\post.html" (
    echo [OK] public\post.html
) else (
    echo [ERROR] 缺少 public\post.html
)

if exist "public\profile.html" (
    echo [OK] public\profile.html
) else (
    echo [ERROR] 缺少 public\profile.html
)

if exist "public\assets\styles.css" (
    echo [OK] public\assets\styles.css
) else (
    echo [ERROR] 缺少 public\assets\styles.css
)

if exist "public\assets\app.js" (
    echo [OK] public\assets\app.js
) else (
    echo [ERROR] 缺少 public\assets\app.js
)

if exist "public\assets\admin.js" (
    echo [OK] public\assets\admin.js
) else (
    echo [ERROR] 缺少 public\assets\admin.js
)

if exist "server\app.js" (
    echo [OK] server\app.js
) else (
    echo [ERROR] 缺少 server\app.js
)

if exist "server\db.js" (
    echo [OK] server\db.js
) else (
    echo [ERROR] 缺少 server\db.js
)

if exist "server\routes\auth.js" (
    echo [OK] server\routes\auth.js
) else (
    echo [ERROR] 缺少 server\routes\auth.js
)

if exist "server\routes\posts.js" (
    echo [OK] server\routes\posts.js
) else (
    echo [ERROR] 缺少 server\routes\posts.js
)

if exist "scripts\init-db.js" (
    echo [OK] scripts\init-db.js
) else (
    echo [ERROR] 缺少 scripts\init-db.js
)

if exist "package.json" (
    echo [OK] package.json
) else (
    echo [ERROR] 缺少 package.json
)

if exist "vercel.json" (
    echo [OK] vercel.json
) else (
    echo [ERROR] 缺少 vercel.json
)

if exist ".gitignore" (
    echo [OK] .gitignore
) else (
    echo [ERROR] 缺少 .gitignore
)

echo.
echo [2] 检查需要排除的文件...
echo.

if exist "node_modules\" (
    echo [WARNING] node_modules\ 存在（应被.gitignore排除）
) else (
    echo [OK] node_modules\ 不存在
)

if exist ".env" (
    echo [WARNING] .env 存在（应被.gitignore排除）
) else (
    echo [OK] .env 不存在
)

if exist "data\" (
    echo [WARNING] data\ 存在（应被.gitignore排除）
) else (
    echo [OK] data\ 不存在
)

if exist "uploads\" (
    echo [WARNING] uploads\ 存在（应被.gitignore排除）
) else (
    echo [OK] uploads\ 不存在
)

echo.
echo [3] 检查.gitignore配置...
echo.

findstr /C:"node_modules" /C:".env" /C:"data/" /C:"uploads/" .gitignore >nul
if %errorlevel%==0 (
    echo [OK] .gitignore 包含必要的排除规则
) else (
    echo [ERROR] .gitignore 缺少必要的排除规则
)

echo.
echo ========================================
echo 验证完成！
echo ========================================
echo.
echo 如果所有检查都通过，可以执行以下步骤上传到GitHub：
echo.
echo git init
echo git add .
echo git commit -m "初始提交：个人博客项目"
echo git remote add origin https://github.com/YOUR_USERNAME/personal-blog.git
echo git branch -M main
echo git push -u origin main
echo.
pause
