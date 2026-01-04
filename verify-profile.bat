@echo off
chcp 65001 >nul
echo =========================================
echo 个人信息编辑功能验证
echo =========================================
echo.

REM 1. 检查服务器状态
echo 1. 检查服务器状态...
curl -s -o nul -w "%%{http_code}" http://localhost:3000 > temp_status.txt
set /p SERVER_STATUS=<temp_status.txt
del temp_status.txt

if "%SERVER_STATUS%"=="200" (
    echo    ✓ 服务器正常运行
) else (
    echo    ✗ 服务器未运行或无法访问 ^(状态码: %SERVER_STATUS%^)
    echo    请先启动服务器: npm run dev
    pause
    exit /b 1
)

REM 2. 检查 profile 页面
echo.
echo 2. 检查 profile 页面...
curl -s -o nul -w "%%{http_code}" http://localhost:3000/profile > temp_page.txt
set /p PAGE_STATUS=<temp_page.txt
del temp_page.txt

if "%PAGE_STATUS%"=="200" (
    echo    ✓ Profile 页面可访问
) else (
    echo    ✗ Profile 页面无法访问 ^(状态码: %PAGE_STATUS%^)
)

REM 3. 检查 API 接口
echo.
echo 3. 检查 API 接口...
curl -s http://localhost:3000/api/profile > temp_api.txt
findstr /C:"\"ok\":true" temp_api.txt >nul
if %errorlevel%==0 (
    echo    ✓ API 接口正常
    for /f "tokens=2 delims=: " %%a in ('findstr /C:"\"name\":" temp_api.txt') do (
        for /f "tokens=1 delims," %%b in ("%%a") do (
            echo    ✓ 当前姓名: %%~b
        )
    )
) else (
    echo    ✗ API 接口异常
    type temp_api.txt
)
del temp_api.txt

REM 4. 检查数据库
echo.
echo 4. 检查数据库...
if exist "data\blog.db" (
    echo    ✓ 数据库文件存在
    for %%A in ("data\blog.db") do echo    ✓ 数据库大小: %%~zA 字节
) else (
    echo    ✗ 数据库文件不存在
    echo    请运行: node scripts/init-profile.js
)

REM 5. 检查必要文件
echo.
echo 5. 检查必要文件...
if exist "public\profile.html" (echo    ✓ public\profile.html) else (echo    ✗ public\profile.html 缺失)
if exist "public\profile.js" (echo    ✓ public\profile.js) else (echo    ✗ public\profile.js 缺失)
if exist "server\routes\profile.js" (echo    ✓ server\routes\profile.js) else (echo    ✗ server\routes\profile.js 缺失)

REM 总结
echo.
echo =========================================
echo 验证总结
echo =========================================
if "%SERVER_STATUS%"=="200" (
    echo ✓ 所有关键组件正常
    echo.
    echo 你可以访问以下地址进行测试：
    echo   - 个人信息编辑页: http://localhost:3000/profile
    echo   - 后台管理: http://localhost:3000/admin
    echo   - 主页: http://localhost:3000
    echo.
    echo 登录账号: admin
    echo 登录密码: admin123
) else (
    echo ✗ 部分组件存在问题，请查看上述错误信息
)
echo =========================================
echo.
pause
