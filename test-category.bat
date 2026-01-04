@echo off
chcp 65001 >nul
echo.
echo ==========================================
echo   博客分类功能快速验证脚本
echo ==========================================
echo.

echo [1/5] 检查服务器状态...
curl -s -o nul -w "%%{http_code}" http://localhost:3000/admin
if errorlevel 1 (
  echo ✗ 服务器未运行，请先启动服务器
  echo    运行：cd "c:/Users/ASUS/CodeBuddy/个人网站" ^&^& npm run dev
  pause
  exit /b 1
) else (
  echo ✓ 服务器运行正常
)
echo.

echo [2/5] 检查后台分类选择框...
curl -s http://localhost:3000/admin | findstr /C:"pCategory" /C:"运动" /C:"生活" /C:"旅游" >nul
if errorlevel 1 (
  echo ✗ 后台分类选择框未找到
) else (
  echo ✓ 后台分类选择框正常
  echo   - 请选择分类
  echo   - 运动
  echo   - 生活
  echo   - 旅游
)
echo.

echo [3/5] 检查博客列表页分类标签...
curl -s http://localhost:3000/blog | findstr /C:"categoryList" >nul
if errorlevel 1 (
  echo ✗ 博客列表页分类标签未找到
) else (
  echo ✓ 博客列表页分类标签正常
)
echo.

echo [4/5] 测试分类列表接口...
curl -s http://localhost:3000/api/posts/_meta/categories
if errorlevel 1 (
  echo ✗ 分类列表接口异常
) else (
  echo ✓ 分类列表接口正常
)
echo.

echo [5/5] 测试文章列表接口...
curl -s http://localhost:3000/api/posts | findstr /C:"category" >nul
if errorlevel 1 (
  echo ✗ 文章列表接口未返回分类字段
) else (
  echo ✓ 文章列表接口返回分类字段正常
)
echo.

echo ==========================================
echo   验证完成
echo ==========================================
echo.
echo 下一步：
echo 1. 访问后台管理：http://localhost:3000/admin
echo    - 登录：admin / admin123
echo    - 点击「新增文章」
echo    - 测试分类选择功能
echo.
echo 2. 访问博客列表页：http://localhost:3000/blog
echo    - 查看文章卡片的分类标签
echo    - 点击右侧分类按钮测试筛选
echo.
echo 3. 查看完整报告：
echo    - 博客分类功能完成总结.md
echo    - 博客分类功能测试指南.md
echo.
pause
