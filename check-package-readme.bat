@echo off
echo ========================================
echo package.json 和 README.md 检查脚本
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

echo [2] 检查 package.json 文件（排除node_modules）...
echo.

set /a pkg_count=0
set "root_pkg_exists="

if exist "%TARGET_DIR%\package.json" (
    echo [FOUND] 根目录: package.json
    set /a pkg_count+=1
    set "root_pkg_exists=1"
)

if exist "%TARGET_DIR%\public\package.json" (
    echo [FOUND] public\: package.json
    set /a pkg_count+=1
    echo [WARNING] public/下存在package.json（应删除）
)

if exist "%TARGET_DIR%\server\package.json" (
    echo [FOUND] server\: package.json
    set /a pkg_count+=1
    echo [WARNING] server/下存在package.json（应删除）
)

if exist "%TARGET_DIR%\api\package.json" (
    echo [FOUND] api\: package.json
    set /a pkg_count+=1
    echo [WARNING] api/下存在package.json（应删除）
)

if exist "%TARGET_DIR%\scripts\package.json" (
    echo [FOUND] scripts\: package.json
    set /a pkg_count+=1
    echo [WARNING] scripts/下存在package.json（应删除）
)

if exist "%TARGET_DIR%\db\package.json" (
    echo [FOUND] db\: package.json
    set /a pkg_count+=1
    echo [WARNING] db/下存在package.json（应删除）
)

echo.
echo package.json 数量: %pkg_count%

echo.
echo [3] 检查 README.md 文件...
echo.

set /a readme_count=0

if exist "%TARGET_DIR%\README.md" (
    echo [FOUND] 根目录: README.md
    set /a readme_count+=1
)

if exist "%TARGET_DIR%\README_DEPLOY.md" (
    echo [FOUND] 根目录: README_DEPLOY.md
    set /a readme_count+=1
)

if exist "%TARGET_DIR%\public\README.md" (
    echo [FOUND] public\: README.md
    set /a readme_count+=1
    echo [WARNING] public/下存在README.md（应删除）
)

if exist "%TARGET_DIR%\server\README.md" (
    echo [FOUND] server\: README.md
    set /a readme_count+=1
    echo [WARNING] server/下存在README.md（应删除）
)

if exist "%TARGET_DIR%\api\README.md" (
    echo [FOUND] api\: README.md
    set /a readme_count+=1
    echo [WARNING] api/下存在README.md（应删除）
)

if exist "%TARGET_DIR%\scripts\README.md" (
    echo [FOUND] scripts\: README.md
    set /a readme_count+=1
    echo [WARNING] scripts/下存在README.md（应删除）
)

if exist "%TARGET_DIR%\db\README.md" (
    echo [FOUND] db\: README.md
    set /a readme_count+=1
    echo [WARNING] db/下存在README.md（应删除）
)

echo.
echo README.md 数量: %readme_count%

echo.
echo [4] 分析项目结构...
echo.

if "%root_pkg_exists%"=="1" (
    echo [INFO] 检测到根目录的package.json
    echo [INFO] 项目类型: 全栈项目（原生HTML + Express后端）
    echo [INFO] 规范要求: 仅保留根目录的package.json
) else (
    echo [WARNING] 未检测到根目录的package.json
)

echo.
echo [5] 检查结果...
echo.

set /a issue_count=0

if %pkg_count% gtr 1 (
    echo [ERROR] 存在多个package.json（应仅有1个）
    set /a issue_count+=1
) else (
    echo [OK] package.json 数量正常（%pkg_count%个）
)

if %readme_count% gtr 2 (
    echo [WARNING] 存在多个README.md（建议保留1-2个）
    set /a issue_count+=1
) else (
    echo [OK] README.md 数量正常（%readme_count%个）
)

echo.
echo [6] 是否需要清理...
echo.

if %pkg_count% gtr 1 (
    echo [发现] 需要清理冗余的package.json文件
    set /a issue_count+=1
)

if exist "%TARGET_DIR%\public\README.md" (
    echo [发现] 需要删除 public/README.md
    set /a issue_count+=1
)

if exist "%TARGET_DIR%\server\README.md" (
    echo [发现] 需要删除 server/README.md
    set /a issue_count+=1
)

if exist "%TARGET_DIR%\api\README.md" (
    echo [发现] 需要删除 api/README.md
    set /a issue_count+=1
)

if exist "%TARGET_DIR%\scripts\README.md" (
    echo [发现] 需要删除 scripts/README.md
    set /a issue_count+=1
)

if exist "%TARGET_DIR%\db\README.md" (
    echo [发现] 需要删除 db/README.md
    set /a issue_count+=1
)

echo.
echo ========================================
echo 检查完成！
echo ========================================
echo.

echo 统计结果：
echo - package.json: %pkg_count% 个
echo - README.md: %readme_count% 个
echo - 发现的问题: %issue_count% 个
echo.

if %issue_count%==0 (
    echo [SUCCESS] 无需清理，文件结构符合规范！
    echo.
    echo 项目结构：
    echo - package.json: 1个（根目录）
    echo - README.md: 1-2个（README.md + README_DEPLOY.md）
    echo.
    echo 接下来可以：
    echo 1. 本地测试：cd blog-deploy ^&^& npm install ^&^& npm run dev
    echo 2. 上传到GitHub：cd blog-deploy ^&^& git init ^&^& git add . ^&^& git commit -m "初始提交" ^&^& git push
    echo.
) else (
    echo [WARNING] 发现 %issue_count% 个问题，建议清理！
    echo.
    echo 是否自动清理这些问题？
    choice /C YN /M "选择 Y: 清理，N: 跳过"

    if errorlevel 2 goto skip_cleanup

    echo.
    echo [7] 开始清理冗余文件...
    echo.

    if exist "%TARGET_DIR%\public\package.json" (
        del "%TARGET_DIR%\public\package.json"
        echo [OK] 已删除 public\package.json
    )

    if exist "%TARGET_DIR%\server\package.json" (
        del "%TARGET_DIR%\server\package.json"
        echo [OK] 已删除 server\package.json
    )

    if exist "%TARGET_DIR%\api\package.json" (
        del "%TARGET_DIR%\api\package.json"
        echo [OK] 已删除 api\package.json
    )

    if exist "%TARGET_DIR%\scripts\package.json" (
        del "%TARGET_DIR%\scripts\package.json"
        echo [OK] 已删除 scripts\package.json
    )

    if exist "%TARGET_DIR%\db\package.json" (
        del "%TARGET_DIR%\db\package.json"
        echo [OK] 已删除 db\package.json
    )

    if exist "%TARGET_DIR%\public\README.md" (
        del "%TARGET_DIR%\public\README.md"
        echo [OK] 已删除 public\README.md
    )

    if exist "%TARGET_DIR%\server\README.md" (
        del "%TARGET_DIR%\server\README.md"
        echo [OK] 已删除 server\README.md
    )

    if exist "%TARGET_DIR%\api\README.md" (
        del "%TARGET_DIR%\api\README.md"
        echo [OK] 已删除 api\README.md
    )

    if exist "%TARGET_DIR%\scripts\README.md" (
        del "%TARGET_DIR%\scripts\README.md"
        echo [OK] 已删除 scripts\README.md
    )

    if exist "%TARGET_DIR%\db\README.md" (
        del "%TARGET_DIR%\db\README.md"
        echo [OK] 已删除 db\README.md
    )

    echo.
    echo [OK] 清理完成！
    echo.
    echo 清理后的文件结构：
    echo - package.json: 1个（根目录）
    echo - README.md: 1-2个（README.md + README_DEPLOY.md）
    echo.
)

:skip_cleanup
echo.
echo 接下来的操作：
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
pause
