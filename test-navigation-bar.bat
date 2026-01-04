@echo off
chcp 65001 >nul
echo =========================================
echo 导航栏标签优化验证
echo =========================================
echo.

echo 正在检查各页面的导航栏配置...
echo.

REM 检查about页面的导航标签
echo 1. 检查about页面的「主页」标签...
curl -s http://localhost:3000/about 2>nul | findstr /C:"class=\"nav-link is-active\"" /C:"href=\"/about\"">about_nav.txt
type about_nav.txt | findstr /C:"主页" >nul
if %errorlevel%==0 (
    echo    ✓ about页面：显示「主页」标签（is-active）
) else (
    echo    ✗ about页面：「主页」标签配置错误
    echo      当前配置：
    type about_nav.txt | findstr /C:"is-active"
    del about_nav.txt
)

REM 检查about页面的其他标签
echo.
echo 2. 检查about页面的完整导航栏...
curl -s http://localhost:3000/about 2>nul | findstr /C:"class=\"nav-link\"" | findstr /C:"我的博客" /C:"后台" >nul
if %errorlevel%==0 (
    echo    ✓ about页面：包含「我的博客」和「后台」标签
) else (
    echo    ✗ about页面：导航栏不完整
)

REM 检查blog页面的导航栏
echo.
echo 3. 检查blog页面的导航栏...
curl -s http://localhost:3000/blog 2>nul | findstr /C:"class=\"nav-link is-active\"" /C:"href=\"/blog\"">blog_nav.txt
type blog_nav.txt | findstr /C:"我的博客" >nul
if %errorlevel%==0 (
    echo    ✓ blog页面：「我的博客」标签为选中状态
) else (
    echo    ✗ blog页面：「我的博客」标签未选中
    del blog_nav.txt
)

REM 检查index页面的导航栏
echo.
echo 4. 检查index页面的导航栏...
curl -s http://localhost:3000/ 2>nul | findstr /C:"class=\"nav-link is-active\"" /C:"href=\"/\"" /C:"主页">index_nav.txt
type index_nav.txt | findstr /C:"主页" >nul
if %errorlevel%==0 (
    echo    ✓ index页面：「主页」标签为选中状态
) else (
    echo    ✗ index页面：「主页」标签未选中
    del index_nav.txt
)

REM 检查所有页面的导航一致性
echo.
echo 5. 检查导航栏样式一致性...
echo.
echo    桌面端导航检查：
for %%P in (index blog about post admin profile) do (
    curl -s http://localhost:3000/%%P 2>nul | findstr /C:"class=\"navbar ml-auto hidden md:flex\"" >nul
    if !errorlevel!==0 (
        echo      - %%P.html ✓
    ) else (
        echo      - %%P.html ✗
    )
)

echo.
echo    移动端导航检查：
for %%P in (index blog about post admin profile) do (
    curl -s http://localhost:3000/%%P 2>nul | findstr /C:"class=\"mobile-nav-panel md:hidden\"" >nul
    if !errorlevel!==0 (
        echo      - %%P.html ✓
    ) else (
        echo      - %%P.html ✗
    )
)

REM 清理临时文件
if exist about_nav.txt del about_nav.txt
if exist blog_nav.txt del blog_nav.txt
if exist index_nav.txt del index_nav.txt

REM 验证总结
echo.
echo =========================================
echo 验证总结
echo =========================================

REM 检查about页面是否有"主页"标签
curl -s http://localhost:3000/about 2>nul | findstr /C:"class=\"nav-link is-active\"" /C:"主页">nul
if %errorlevel%==0 (
    echo ✓ 导航栏优化成功
    echo.
    echo about页面导航栏配置：
    echo   - 主页（选中）
    echo   - 我的博客
    echo   - 后台
    echo.
    echo 测试步骤：
    echo 1. 访问 http://localhost:3000/about
    echo 2. 查看顶部导航栏
    echo 3. 应显示「主页」标签（高亮）
    echo 4. 点击「我的博客」→ 应跳转到 /blog
    echo 5. 点击「主页」→ 应保持 /about
) else (
    echo ✗ 导航栏配置存在问题
    echo.
    echo 原因：about页面缺少「主页」标签或配置错误
    echo 解决：需要修复 public/about.html 文件
)

echo.
echo =========================================
pause
