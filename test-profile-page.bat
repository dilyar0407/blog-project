@echo off
chcp 65001 >nul
echo =========================================
echo 个人信息编辑页面空白问题验证
echo =========================================
echo.

echo 正在检查页面HTML内容...
echo.

REM 检查initPageMotion调用
echo 1. 检查页面是否包含 initPageMotion() 调用...
curl -s http://localhost:3000/profile 2>nul | findstr /C:"initPageMotion" >nul
if %errorlevel%==0 (
    echo    ✓ 页面包含 initPageMotion() 调用
) else (
    echo    ✗ 页面缺少 initPageMotion() 调用【可能导致空白】
)

REM 检查页面关键元素
echo.
echo 2. 检查页面关键元素...
curl -s http://localhost:3000/profile 2>nul | findstr /C:"编辑个人信息" >nul
if %errorlevel%==0 (
    echo    ✓ 包含「编辑个人信息」文字
) else (
    echo    ✗ 缺少关键文字内容
)

curl -s http://localhost:3000/profile 2>nul | findstr /C:"profileForm" >nul
if %errorlevel%==0 (
    echo    ✓ 包含表单元素
) else (
    echo    ✗ 缺少表单元素
)

REM 检查CSS文件
echo.
echo 3. 检查CSS文件加载...
curl -s -I http://localhost:3000/assets/styles.css 2>nul | findstr "200" >nul
if %errorlevel%==0 (
    echo    ✓ styles.css 加载正常
) else (
    echo    ✗ styles.css 加载失败
)

REM 检查JS文件
echo.
echo 4. 检查JS文件加载...
curl -s -I http://localhost:3000/assets/app.js 2>nul | findstr "200" >nul
if %errorlevel%==0 (
    echo    ✓ app.js 加载正常
) else (
    echo    ✗ app.js 加载失败
)

REM 检查API接口
echo.
echo 5. 检查API接口...
curl -s http://localhost:3000/api/profile 2>nul | findstr /C:"\"ok\":true" >nul
if %errorlevel%==0 (
    echo    ✓ API接口正常
) else (
    echo    ✗ API接口异常
)

REM 检查CSS中的page类设置
echo.
echo 6. 检查CSS淡入效果设置...
findstr /C:".page {" /C:"opacity: 0" public\assets\styles.css >nul
if %errorlevel%==0 (
    echo    ⚠ CSS包含淡入效果设置
    echo      说明：页面默认透明，需要 initPageMotion() 激活
) else (
    echo    ✓ CSS无淡入效果
)

echo.
echo =========================================
echo 验证总结
echo =========================================

curl -s http://localhost:3000/profile 2>nul | findstr /C:"initPageMotion" >nul
if %errorlevel%==0 (
    echo ✓ 页面应该可以正常显示
    echo.
    echo 访问地址：http://localhost:3000/profile
    echo.
    echo 如果页面仍然空白，请：
    echo 1. 按 Ctrl+Shift+R 强制刷新浏览器
    echo 2. 按 F12 打开开发者工具查看Console错误
    echo 3. 检查 Network 面板，确认资源加载状态
) else (
    echo ✗ 页面可能显示空白
    echo.
    echo 原因：缺少 initPageMotion() 调用
    echo 解决：需要重新修复 profile.html 文件
)

echo.
echo =========================================
pause
