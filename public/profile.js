/**
 * 主页脚本：从数据库加载个人信息
 */

// 页面加载完成后获取个人信息
document.addEventListener('DOMContentLoaded', async () => {
  loadProfileFromDB();
});

/**
 * 从数据库加载个人信息并填充到主页
 */
async function loadProfileFromDB() {
  try {
    const res = await fetch('/api/profile');
    const result = await res.json();
    
    if (result.ok && result.data) {
      populateProfile(result.data);
    }
  } catch (err) {
    console.error('[主页] 加载个人信息失败:', err);
    // 如果加载失败，使用默认值（不显示错误）
  }
}

/**
 * 填充个人信息到主页
 */
function populateProfile(data) {
  // 更新姓名
  const nameEl = document.querySelector('h1');
  if (nameEl && data.name) {
    nameEl.textContent = data.name;
  }
  
  // 更新性别和生日标签
  const infoTags = document.querySelectorAll('.info-tag');
  if (infoTags.length >= 2) {
    // 第一个标签是性别
    if (infoTags[0] && data.gender) {
      infoTags[0].innerHTML = `
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" style="vertical-align:text-bottom; margin-right:4px;">
          <path d="M12 4.5C7 4.5 2.73 7.61 1 12c1.73 4.39 6 7.5 11 7.5s9.27-3.11 11-7.5c-1.73-4.39-6-7.5-11-7.5zM12 17c-2.76 0-5-2.24-5-5s2.24-5 5-5 5 2.24 5 5-2.24 5-5 5zm0-8c-1.66 0-3 1.34-3 3s1.34 3 3 3 3-1.34 3-3-1.34-3-3-3z" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
        ${data.gender}
      `;
    }
    
    // 第二个标签是生日
    if (infoTags[1] && data.birthday) {
      infoTags[1].innerHTML = `
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" style="vertical-align:text-bottom; margin-right:4px;">
          <path d="M19 4h-1V2h-2v2H8V2H6v2H5c-1.11 0-1.99.9-1.99 2L3 20c0 1.1.89 2 2 2h14c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 16H5V9h14v11z" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
        ${data.birthday}
      `;
    }
  }
  
  // 更新专业
  const professionEl = document.querySelector('.inline-flex.items-center.gap-2');
  if (professionEl && data.profession) {
    const professionText = professionEl.querySelector('span');
    if (professionText) {
      professionText.textContent = data.profession;
    }
  }
  
  // 更新爱好标签
  const hobbiesContainer = document.querySelector('.flex.items-center.justify-center.flex-wrap.gap-3');
  if (hobbiesContainer && data.hobbies && Array.isArray(data.hobbies)) {
    const hobbiesTitle = hobbiesContainer.parentElement.querySelector('h2');
    hobbiesContainer.innerHTML = data.hobbies.map(hobby => {
      // 为爱好添加 emoji
      const emojiMap = {
        '阅读': '📚',
        '阅读技术博客': '📚',
        '编程': '💻',
        '编程与开源': '💻',
        '开源': '💻',
        '音乐': '🎵',
        '音乐欣赏': '🎵',
        '运动': '🏃',
        '运动健身': '🏃',
        '健身': '🏃',
        '游戏': '🎮',
        '游戏体验': '🎮'
      };
      
      let emoji = '';
      for (const [key, value] of Object.entries(emojiMap)) {
        if (hobby.includes(key)) {
          emoji = value;
          break;
        }
      }
      
      return `<span class="hobby-tag">${emoji || ''} ${hobby}</span>`;
    }).join('');
  }
  
  // 更新特长卡片
  if (data.skills && Array.isArray(data.skills)) {
    const skillsContainer = document.querySelector('.grid.grid-cols-1.md\\:grid-cols-2.gap-4');
    if (skillsContainer) {
      const iconMap = {
        '前端开发': '<path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>',
        'UI/UX 设计': '<path d="M4 7h16M4 11h16M4 15h16" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>',
        '高效学习': '<circle cx="12" cy="12" r="10" stroke="currentColor" stroke-width="2"/><path d="M12 6v6l4 2" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>',
        '团队协作': '<path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><circle cx="9" cy="7" r="4" stroke="currentColor" stroke-width="2"/>',
        '默认': '<path d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>'
      };
      
      skillsContainer.innerHTML = data.skills.map(skill => {
        const icon = iconMap[skill.name] || iconMap['默认'];
        
        return `
          <div class="skill-card" style="padding:20px; background: var(--surface-2); border-radius:12px; border:1px solid var(--border); transition:all 0.2s;">
            <div class="flex items-center gap-2 mb-2" style="margin-bottom:8px;">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" style="color: var(--brand);">
                ${icon}
              </svg>
              <span style="font-size:15px; font-weight:600; color: var(--text);">${escapeHtml(skill.name || '')}</span>
            </div>
            <p style="font-size:13px; color: var(--muted); line-height:1.6; margin:0;">${escapeHtml(skill.desc || '')}</p>
          </div>
        `;
      }).join('');
    }
  }
  
  // 更新头像（如果有自定义头像）
  if (data.avatar_url) {
    const avatarContainer = document.querySelector('.avatar-center-container');
    if (avatarContainer) {
      avatarContainer.innerHTML = `<img src="${data.avatar_url}" alt="头像" style="width:100%; height:100%; object-fit:cover;" />`;
    }
  }
}

/**
 * HTML 转义
 */
function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}
