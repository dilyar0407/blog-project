-- 博客分类功能初始化脚本
-- 为现有文章设置默认分类（运动/生活/旅游）

-- 更新现有文章的分类（根据内容或随机分配）
-- 这里示例将所有未分类文章设置为"生活"
UPDATE posts 
SET category = '生活' 
WHERE category IS NULL OR category = '' OR category = '未分类';

-- 如果想要根据文章ID分配不同分类，可以使用：
-- UPDATE posts SET category = '运动' WHERE id % 3 = 1 AND (category IS NULL OR category = '');
-- UPDATE posts SET category = '生活' WHERE id % 3 = 2 AND (category IS NULL OR category = '');
-- UPDATE posts SET category = '旅游' WHERE id % 3 = 0 AND (category IS NULL OR category = '');

-- 验证分类设置
SELECT category, COUNT(*) as count 
FROM posts 
GROUP BY category 
ORDER BY count DESC;
