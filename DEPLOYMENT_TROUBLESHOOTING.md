# 部署常见问题及解决方案

## GitHub相关问题

### 问题1：Git推送失败，提示认证错误
**错误信息**：
```
fatal: Authentication failed for 'https://github.com/...'
```

**解决方案**：
1. 使用GitHub Personal Access Token替代密码：
   - GitHub → Settings → Developer settings → Personal access tokens → Tokens (classic)
   - Generate new token → 选择 `repo` 权限
   - 复制token
2. 使用token推送：
   ```bash
   git push
   # 输入GitHub用户名
   # 输入token（不是密码）
   ```
3. 或者使用SSH方式：
   ```bash
   # 生成SSH密钥
   ssh-keygen -t ed25519 -C "your_email@example.com"

   # 添加到GitHub
   cat ~/.ssh/id_ed25519.pub
   # 复制内容到 GitHub → Settings → SSH keys → New SSH key

   # 修改远程仓库地址
   git remote set-url origin git@github.com:YOUR_USERNAME/personal-blog.git
   ```

---

### 问题2：GitHub仓库连接失败
**错误信息**：
```
fatal: unable to access 'https://github.com/...': Failed to connect to github.com
```

**解决方案**：
1. 检查网络连接
2. 配置代理（如果需要）：
   ```bash
   git config --global http.proxy http://proxy:port
   git config --global https.proxy http://proxy:port
   ```
3. 使用国内镜像（不推荐，可能不稳定）

---

## Vercel部署相关问题

### 问题3：部署失败，提示"Build Error"
**错误信息**：
```
Error: Build failed with status code 1
```

**解决方案**：
1. 检查 `package.json` 中的脚本命令是否正确
2. 确认所有依赖在 `dependencies` 中正确声明
3. 查看Vercel日志了解具体错误：
   ```bash
   vercel logs
   ```
4. 本地测试构建：
   ```bash
   npm install
   npm run dev
   ```

---

### 问题4：部署成功但页面显示404
**错误信息**：
```
404 | This page could not be found
```

**解决方案**：
1. 检查 `vercel.json` 配置是否正确：
   ```json
   {
     "routes": [
       {
         "src": "/(.*)",
         "dest": "/public/$1"
       }
     ]
   }
   ```
2. 确认 `public/` 目录存在且包含 `index.html`
3. 重新部署：
   ```bash
   vercel --prod
   ```

---

### 问题5：静态资源加载失败（CSS、JS、图片）
**错误信息**：
```
GET /assets/styles.css 404
GET /uploads/images/xxx.jpg 404
```

**解决方案**：
1. 检查文件路径是否正确（区分大小写）
2. 检查 `vercel.json` 中的静态资源配置：
   ```json
   {
     "routes": [
       {
         "src": "/uploads/(.*)",
         "dest": "/uploads/$1"
       },
       {
         "src": "/assets/(.*)",
         "dest": "/public/assets/$1"
       }
     ]
   }
   ```
3. 确认文件已提交到GitHub仓库（检查.gitignore）

---

## 数据库相关问题

### 问题6：数据库连接失败
**错误信息**：
```
Error: SQLITE_CANTOPEN: unable to open database file
```

**解决方案**：
1. 确认 `data/` 目录已添加到 `.gitignore`
2. Vercel环境下，SQLite会使用内存模式（每次部署重置）
3. 生产环境建议使用PostgreSQL（参考 `DATABASE_MIGRATION.md`）

---

### 问题7：数据丢失
**现象**：每次部署后，博客文章或评论消失

**解决方案**：
1. 默认情况下，Vercel使用内存SQLite，每次部署会重置
2. 方案A：使用PostgreSQL持久化存储
   - 添加Vercel Postgres
   - 配置DATABASE_URL环境变量
   - 修改数据库连接代码
3. 方案B：定期导出SQLite数据并手动导入

---

## API相关问题

### 问题8：API请求失败（跨域错误）
**错误信息**：
```
Access to fetch at 'https://...' from origin 'https://...' has been blocked by CORS policy
```

**解决方案**：
1. 确认后端已配置CORS中间件（`server/app.js`）：
   ```javascript
   app.use(cors());
   ```
2. 前端使用相对路径（已正确配置）：
   ```javascript
   const API = {
     base: '',  // 自动使用当前域名
   };
   ```

---

### 问题9：登录功能失效
**错误信息**：
```
Error: Token expired
```

**解决方案**：
1. 检查JWT_SECRET环境变量是否配置
2. 在Vercel项目Settings → Environment Variables中添加：
   - Name: `JWT_SECRET`
   - Value: 生成一个随机字符串（至少32位）
3. 重新部署：
   ```bash
   vercel --prod
   ```

---

## 文件上传相关问题

### 问题10：图片上传失败
**错误信息**：
```
Error: File too large
```

**解决方案**：
1. 检查文件大小限制（默认1MB）
2. 修改 `server/app.js` 中的限制：
   ```javascript
   app.use(express.json({ limit: '1mb' }));
   ```
3. 或使用云存储（Vercel Blob、Cloudinary）

---

### 问题11：图片无法显示
**现象**：上传成功但图片显示不出来

**解决方案**：
1. 检查图片URL是否正确
2. 确认 `/uploads/` 路由配置正确
3. 检查图片文件是否存在
4. 清除浏览器缓存

---

## 性能相关问题

### 问题12：页面加载慢
**解决方案**：
1. 压缩图片（使用TinyPNG等工具）
2. 启用Vercel的图片优化
3. 使用CDN加速
4. 减少不必要的HTTP请求

---

### 问题13：Vercel免费额度用完
**现象**：无法访问或显示"Bandwidth exceeded"

**解决方案**：
1. 查看Vercel Dashboard的Usage页面
2. 清理不必要的部署
3. 优化资源（压缩图片、减少请求）
4. 升级到Pro套餐（$20/月）

---

## 环境变量相关问题

### 问题14：环境变量不生效
**解决方案**：
1. 确认在Vercel项目Settings → Environment Variables中正确配置
2. 环境变量名称必须大写
3. 修改环境变量后需要重新部署：
   ```bash
   vercel --prod
   ```
4. 在代码中使用 `process.env.VARIABLE_NAME` 访问

---

## 其他问题

### 问题15：样式显示异常
**现象**：页面布局错乱或颜色不对

**解决方案**：
1. 检查Tailwind CSS是否正确加载
2. 清除浏览器缓存
3. 检查CSS文件路径
4. 使用浏览器开发者工具检查元素样式

---

### 问题16：移动端显示异常
**现象**：手机上布局错乱

**解决方案**：
1. 检查响应式断点配置
2. 测试不同设备尺寸
3. 使用Chrome DevTools的设备模拟器调试
4. 检查viewport meta标签

---

### 问题17：导航跳转错误
**现象**：点击导航栏链接跳转到404页面

**解决方案**：
1. 检查 `vercel.json` 路由配置
2. 确认所有HTML文件都在 `public/` 目录下
3. 使用相对路径而非绝对路径
4. 重新部署

---

## 获取帮助

### 查看日志
```bash
vercel logs              # 查看所有日志
vercel logs --follow     # 实时查看日志
```

### 本地调试
```bash
# 本地运行测试
npm run dev

# 检查数据库
npm run init-db
```

### 联系支持
- Vercel官方文档：https://vercel.com/docs
- GitHub文档：https://docs.github.com
- Node.js文档：https://nodejs.org/docs

---

## 预防措施

### 1. 定期备份数据
- 导出SQLite数据库文件
- 备份上传的图片

### 2. 版本控制
- 使用Git管理代码
- 为重要功能创建分支

### 3. 监控部署
- 定期查看Vercel日志
- 设置错误通知

### 4. 测试流程
- 本地测试通过后再部署
- 部署后验证所有功能

---

## 优化建议

### 1. 性能优化
- 压缩图片
- 使用CDN
- 启用Gzip压缩
- 优化数据库查询

### 2. 安全加固
- 配置HTTPS（Vercel自动提供）
- 验证用户输入
- 使用强密码
- 定期更新依赖

### 3. SEO优化
- 添加meta标签
- 生成sitemap
- 优化页面标题
- 添加结构化数据

---

希望这些解决方案能帮助你解决部署过程中的问题！如果问题仍未解决，请提供具体的错误信息，以便进一步排查。
