const express = require('express');
const multer = require('multer');
const path = require('path');
const { getDb } = require('../db');

const router = express.Router();

// 配置文件上传（头像）
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, path.join(__dirname, '..', 'uploads'));
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    cb(null, `avatar_${Date.now()}${ext}`);
  }
});

const upload = multer({
  storage,
  limits: { fileSize: 2 * 1024 * 1024 }, // 限制 2MB
  fileFilter: (req, file, cb) => {
    const allowedTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('只支持 JPEG、PNG、GIF、WebP 格式的图片'), false);
    }
  }
});

/**
 * 获取个人信息
 * GET /api/profile
 */
router.get('/', async (req, res) => {
  try {
    const db = await getDb();
    const profile = await db.get('SELECT * FROM profiles ORDER BY id DESC LIMIT 1');
    
    if (!profile) {
      return res.status(404).json({ ok: false, error: '未找到个人信息' });
    }
    
    // 解析爱好数组
    const hobbies = profile.hobbies ? profile.hobbies.split(',').map(h => h.trim()) : [];
    
    // 解析特长数组
    const skills = profile.skills ? profile.skills.split('|').map(s => {
      const [name, desc] = s.split(':');
      return { name: name?.trim() || '', desc: desc?.trim() || '' };
    }) : [];
    
    res.json({
      ok: true,
      data: {
        id: profile.id,
        name: profile.name,
        gender: profile.gender,
        birthday: profile.birthday,
        profession: profile.profession,
        hobbies,
        skills,
        avatar_url: profile.avatar_url,
        updated_at: profile.updated_at,
        created_at: profile.created_at
      }
    });
  } catch (err) {
    console.error('[profile] 获取失败:', err);
    res.status(500).json({ ok: false, error: '获取个人信息失败' });
  }
});

/**
 * 更新个人信息
 * PUT /api/profile
 * Body: { name, gender, birthday, profession, hobbies, skills }
 */
router.put('/', async (req, res) => {
  try {
    const { name, gender, birthday, profession, hobbies, skills } = req.body;
    
    // 表单校验
    if (!name || name.trim().length === 0) {
      return res.status(400).json({ ok: false, error: '姓名不能为空' });
    }
    
    if (!gender || !['男', '女', '其他'].includes(gender)) {
      return res.status(400).json({ ok: false, error: '性别格式不正确' });
    }
    
    // 生日格式校验（YYYY-MM-DD）
    const birthdayRegex = /^\d{4}-\d{2}-\d{2}$/;
    if (!birthday || !birthdayRegex.test(birthday)) {
      return res.status(400).json({ ok: false, error: '生日格式不正确，应为 YYYY-MM-DD' });
    }
    
    const birthdayDate = new Date(birthday);
    if (isNaN(birthdayDate.getTime())) {
      return res.status(400).json({ ok: false, error: '生日不是有效的日期' });
    }
    
    if (!profession || profession.trim().length === 0) {
      return res.status(400).json({ ok: false, error: '专业不能为空' });
    }
    
    if (!hobbies || !Array.isArray(hobbies) || hobbies.length === 0) {
      return res.status(400).json({ ok: false, error: '至少需要一个爱好' });
    }
    
    if (!skills || !Array.isArray(skills) || skills.length === 0) {
      return res.status(400).json({ ok: false, error: '至少需要一个特长' });
    }
    
    const db = await getDb();
    const now = new Date().toISOString();
    
    // 转换为字符串存储
    const hobbiesStr = hobbies.join(',');
    const skillsStr = skills.map(s => `${s.name}:${s.desc}`).join('|');
    
    // 检查是否存在记录
    const existing = await db.get('SELECT id FROM profiles ORDER BY id DESC LIMIT 1');
    
    if (existing) {
      // 更新现有记录
      await db.run(
        'UPDATE profiles SET name = ?, gender = ?, birthday = ?, profession = ?, hobbies = ?, skills = ?, updated_at = ? WHERE id = ?',
        [name.trim(), gender, birthday, profession.trim(), hobbiesStr, skillsStr, now, existing.id]
      );
    } else {
      // 插入新记录
      await db.run(
        'INSERT INTO profiles (name, gender, birthday, profession, hobbies, skills, updated_at, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
        [name.trim(), gender, birthday, profession.trim(), hobbiesStr, skillsStr, now, now]
      );
    }
    
    res.json({ ok: true, message: '个人信息更新成功' });
  } catch (err) {
    console.error('[profile] 更新失败:', err);
    res.status(500).json({ ok: false, error: '更新个人信息失败' });
  }
});

/**
 * 上传头像
 * POST /api/profile/avatar
 * Multer: 单文件上传
 */
router.post('/avatar', upload.single('avatar'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ ok: false, error: '未上传文件' });
    }
    
    const avatarUrl = `/uploads/${req.file.filename}`;
    const db = await getDb();
    const now = new Date().toISOString();
    
    // 更新数据库中的头像 URL
    await db.run(
      'UPDATE profiles SET avatar_url = ?, updated_at = ? WHERE id = (SELECT id FROM profiles ORDER BY id DESC LIMIT 1)',
      [avatarUrl, now]
    );
    
    res.json({ 
      ok: true, 
      message: '头像上传成功',
      data: { avatar_url: avatarUrl }
    });
  } catch (err) {
    console.error('[profile] 上传头像失败:', err);
    res.status(500).json({ ok: false, error: '上传头像失败' });
  }
});

/**
 * 删除头像
 * DELETE /api/profile/avatar
 */
router.delete('/avatar', async (req, res) => {
  try {
    const db = await getDb();
    const now = new Date().toISOString();
    
    await db.run(
      'UPDATE profiles SET avatar_url = NULL, updated_at = ? WHERE id = (SELECT id FROM profiles ORDER BY id DESC LIMIT 1)',
      [now]
    );
    
    res.json({ ok: true, message: '头像已删除' });
  } catch (err) {
    console.error('[profile] 删除头像失败:', err);
    res.status(500).json({ ok: false, error: '删除头像失败' });
  }
});

module.exports = router;
