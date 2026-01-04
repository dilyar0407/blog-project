#!/bin/bash
# 个人信息编辑功能快速验证脚本

echo "========================================="
echo "个人信息编辑功能验证"
echo "========================================="
echo ""

# 1. 检查服务器状态
echo "1. 检查服务器状态..."
SERVER_STATUS=$(curl -s -o /dev/null -w "%{http_code}" http://localhost:3000)
if [ "$SERVER_STATUS" = "200" ]; then
    echo "   ✓ 服务器正常运行"
else
    echo "   ✗ 服务器未运行或无法访问 (状态码: $SERVER_STATUS)"
    echo "   请先启动服务器: npm run dev"
    exit 1
fi

# 2. 检查 profile 页面
echo ""
echo "2. 检查 profile 页面..."
PAGE_STATUS=$(curl -s -o /dev/null -w "%{http_code}" http://localhost:3000/profile)
if [ "$PAGE_STATUS" = "200" ]; then
    echo "   ✓ Profile 页面可访问"
else
    echo "   ✗ Profile 页面无法访问 (状态码: $PAGE_STATUS)"
fi

# 3. 检查 API 接口
echo ""
echo "3. 检查 API 接口..."
API_RESPONSE=$(curl -s http://localhost:3000/api/profile)
API_OK=$(echo "$API_RESPONSE" | grep -o '"ok":true')

if [ -n "$API_OK" ]; then
    echo "   ✓ API 接口正常"
    NAME=$(echo "$API_RESPONSE" | grep -o '"name":"[^"]*"' | cut -d'"' -f4)
    echo "   ✓ 当前姓名: $NAME"
else
    echo "   ✗ API 接口异常"
    echo "   响应: $API_RESPONSE"
fi

# 4. 检查数据库
echo ""
echo "4. 检查数据库..."
if [ -f "data/blog.db" ]; then
    echo "   ✓ 数据库文件存在"
    DB_SIZE=$(ls -lh data/blog.db | awk '{print $5}')
    echo "   ✓ 数据库大小: $DB_SIZE"
else
    echo "   ✗ 数据库文件不存在"
    echo "   请运行: node scripts/init-profile.js"
fi

# 5. 检查必要文件
echo ""
echo "5. 检查必要文件..."
FILES_OK=true
for file in "public/profile.html" "public/profile.js" "server/routes/profile.js"; do
    if [ -f "$file" ]; then
        echo "   ✓ $file"
    else
        echo "   ✗ $file 缺失"
        FILES_OK=false
    fi
done

# 总结
echo ""
echo "========================================="
echo "验证总结"
echo "========================================="
if [ "$SERVER_STATUS" = "200" ] && [ "$PAGE_STATUS" = "200" ] && [ -n "$API_OK" ] && [ "$FILES_OK" = true ]; then
    echo "✓ 所有关键组件正常"
    echo ""
    echo "你可以访问以下地址进行测试："
    echo "  - 个人信息编辑页: http://localhost:3000/profile"
    echo "  - 后台管理: http://localhost:3000/admin"
    echo "  - 主页: http://localhost:3000"
    echo ""
    echo "登录账号: admin"
    echo "登录密码: admin123"
else
    echo "✗ 部分组件存在问题，请查看上述错误信息"
fi
echo "========================================="
