@echo off
echo ========================================
echo    个人博客服务器启动
echo ========================================
echo.

cd /d "%~dp0"

echo [1/2] 停止旧的 Node.js 进程...
taskkill /F /IM node.exe >nul 2>&1
timeout /t 2 /nobreak >nul

echo.
echo [2/2] 启动新的服务器...
echo.
echo 服务器地址: http://localhost:3000
echo 主页地址: http://localhost:3000/
echo 博客地址: http://localhost:3000/blog
echo 关于我: http://localhost:3000/about
echo 后台管理: http://localhost:3000/admin
echo 个人信息编辑: http://localhost:3000/profile
echo.
echo 按 Ctrl+C 停止服务器
echo ========================================
echo.

node server/app.js

pause
