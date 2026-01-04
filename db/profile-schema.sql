/**
 * 个人信息数据表结构
 * 用于存储主页展示的个人信息
 */

-- 创建个人信息表
CREATE TABLE IF NOT EXISTS profiles (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL DEFAULT 'dilyar',
  gender TEXT NOT NULL DEFAULT '男',
  birthday TEXT NOT NULL DEFAULT '1999-01-01',
  profession TEXT NOT NULL DEFAULT '前端开发与设计',
  hobbies TEXT NOT NULL DEFAULT '阅读技术博客,编程与开源,音乐欣赏,运动健身,游戏体验',
  skills TEXT NOT NULL DEFAULT '前端开发:熟练使用 Vue3 + React + TailwindCSS，构建高性能、响应式的现代化 Web 应用|UI/UX 设计:注重用户体验和视觉细节，能够从用户角度设计直观、美观的界面交互|高效学习:快速掌握新技术栈，善于将理论知识转化为实际项目经验|团队协作:良好的沟通能力，能够与团队成员高效协作，共同完成项目目标',
  avatar_url TEXT,
  updated_at TEXT NOT NULL,
  created_at TEXT NOT NULL
);

-- 插入默认数据（仅当表为空时）
INSERT INTO profiles (name, gender, birthday, profession, hobbies, skills, avatar_url, updated_at, created_at)
SELECT 
  'dilyar',
  '男',
  '1999-01-01',
  '前端开发与设计',
  '阅读技术博客,编程与开源,音乐欣赏,运动健身,游戏体验',
  '前端开发:熟练使用 Vue3 + React + TailwindCSS，构建高性能、响应式的现代化 Web 应用|UI/UX 设计:注重用户体验和视觉细节，能够从用户角度设计直观、美观的界面交互|高效学习:快速掌握新技术栈，善于将理论知识转化为实际项目经验|团队协作:良好的沟通能力，能够与团队成员高效协作，共同完成项目目标',
  NULL,
  datetime('now'),
  datetime('now')
WHERE NOT EXISTS (SELECT 1 FROM profiles LIMIT 1);
