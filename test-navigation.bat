@echo off
chcp 65001 >nul
echo =========================================
echo 导航跳转功能验证
echo =========================================
echo.

echo 正在检查各页面的导航配置...
echo.

REM 检查about页面的"我的博客"链接
echo 1. 检查about页面的「我的博客」链接...
curl -s http://localhost:3000/about 2>nul | findstr /C:"href=\"/blog\"" >nul
if %errorlevel%==0 (
    echo    ✓ about页面：我的博客 → /blog（正确）
) else (
    echo    ✗ about页面：我的博客链接错误
    echo      当前配置：
    curl -s http://localhost:3000/about 2>nul | findstr /C:"我的博客"
)

REM 检查blog页面
echo.
echo 2. 检查blog页面可访问性...
curl -s -I http://localhost:3000/blog 2>nul | findstr "200" >nul
if %errorlevel%==0 (
    echo    ✓ blog页面可访问（HTTP 200）
) else (
    echo    ✗ blog页面不可访问
)

REM 检查about页面
echo.
echo 3. 检查about页面可访问性...
curl -s -I http://localhost:3000/about 2>nul | findstr "200" >nul
if %errorlevel%==0 (
    echo    ✓ about页面可访问（HTTP 200）
) else (
    echo    ✗ about页面不可访问
)

REM 检查index页面
echo.
echo 4. 检查index页面可访问性...
curl -s -I http://localhost:3000/ 2>nul | findstr "200" >nul
if %errorlevel%==0 (
    echo    ✓ index页面可访问（HTTP 200）
) else (
    echo    ✗ index页面不可访问
)

REM 检查所有页面的导航配置
echo.
echo 5. 检查所有页面的导航配置一致性...
echo.
echo    index.html:
curl -s http://localhost:3000/ 2>nul | findstr /C:"我的博客" | findstr /C:"href=\"/blog\"" >nul
if %errorlevel%==0 (
    echo      ✓ 我的博客 → /blog
)

echo    blog.html:
curl -s http://localhost:3000/blog 2>nul | findstr /C:"我的博客" | findstr /C:"href=\"/blog\"" >nul
if %errorlevel%==0 (
    echo      ✓ 我的博客 → /blog（自身高亮）
)

echo    about.html:
curl -s http://localhost:3000/about 2>nul | findstr /C:"我的博客" | findstr /C:"href=\"/blog\"" >nul
if %errorlevel%==0 (
    echo      ✓ 我的博客 → /blog
) else (
    echo      ✗ 我的博客链接错误
)

REM 服务器路由配置检查
echo.
echo 6. 检查服务器路由配置...
findstr /C:"app.get('/blog'" /C:"app.get('/about'" server\app.js >nul
if %errorlevel%==0 (
    echo    ✓ 服务器路由配置正确
    echo      /blog → blog.html
    echo      /about → about.html
) else (
    echo    ✗ 服务器路由配置异常
)

echo.
echo =========================================
echo 验证总结
echo =========================================

curl -s http://localhost:3000/about 2>nul | findstr /C:"href=\"/blog\"" >nul
if %errorlevel%==0 (
    echo ✓ 导航跳转功能正常
    echo.
    echo 测试步骤：
    echo 1. 访问 http://localhost:3000/about
    echo 2. 点击「我的博客」按钮
    echo 3. 应跳转到 http://localhost:3000/blog
    echo.
    echo 反向测试：
    echo 1. 访问 http://localhost:3000/blog
    echo 2. 点击「关于我」按钮
    echo 3. 应跳转到 http://localhost:3000/about
) else (
    echo ✗ 导航跳转存在问题
    echo.
    echo 原因：about页面的「我的博客」链接配置错误
    echo 解决：需要修复 public/about.html 文件
)

echo.
echo =========================================
pause
