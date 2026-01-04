// 首页逻辑：列表 + 分类 + 搜索 + 分页
// 交互优化：骨架屏、分类选中态、卡片 hover 上浮、输入抖动反馈

let state = {
  page: 1,
  limit: 8,
  category: '',
  search: ''
};

function renderCategorySkeleton() {
  const box = qs('#categoryList');
  box.innerHTML = '';
  for (let i = 0; i < 8; i++) {
    const s = document.createElement('div');
    s.className = 'skeleton';
    s.style.width = `${70 + (i % 3) * 18}px`;
    s.style.height = '30px';
    box.appendChild(s);
  }
}

function renderPostSkeleton() {
  const list = qs('#postList');
  list.innerHTML = '';
  for (let i = 0; i < state.limit; i++) {
    const wrap = document.createElement('div');
    wrap.className = 'skeleton';
    wrap.style.padding = '16px';

    wrap.innerHTML = `
      <div style="height:14px; width:40%; border-radius:9999px; background: color-mix(in srgb, var(--surface) 40%, var(--surface-2));"></div>
      <div style="margin-top:10px; height:18px; width:70%; border-radius:9999px; background: color-mix(in srgb, var(--surface) 40%, var(--surface-2));"></div>
      <div style="margin-top:10px; height:14px; width:92%; border-radius:9999px; background: color-mix(in srgb, var(--surface) 40%, var(--surface-2));"></div>
      <div style="margin-top:8px; height:14px; width:86%; border-radius:9999px; background: color-mix(in srgb, var(--surface) 40%, var(--surface-2));"></div>
      <div style="margin-top:12px; height:12px; width:30%; border-radius:9999px; background: color-mix(in srgb, var(--surface) 40%, var(--surface-2));"></div>
    `;

    list.appendChild(wrap);
  }
}

function postCard(p) {
  const a = document.createElement('a');
  a.href = `/post?id=${encodeURIComponent(p.id)}`;
  a.className = 'card card-pad card-hover';
  a.style.display = 'block';
  a.style.textDecoration = 'none';
  a.style.color = 'inherit';

  // 封面图HTML（带懒加载）
  const coverImgHtml = renderCoverImage(p);

  a.innerHTML = `
    <div class="post-card-layout">
      ${coverImgHtml}
      <div class="post-card-content">
        <div>
          <div class="text-lg font-semibold" style="letter-spacing:.2px">${escapeHtml(p.title)}</div>
          <div class="mt-2 text-sm post-card-summary" style="color: var(--muted)">${escapeHtml(p.summary)}</div>
        </div>
        <div class="text-xs" style="color: var(--muted); text-align:right; min-width: 140px">
          <div class="pill" style="border-color: color-mix(in srgb, var(--brand) 18%, var(--border));">${escapeHtml(p.category)}</div>
          <div class="mt-2">阅读 ${p.views} · 点赞 ${p.likes}</div>
        </div>
      </div>
    </div>
    <div class="mt-3 text-xs" style="color: var(--muted)">发布于 ${escapeHtml(fmtDate(p.created_at))}</div>
  `;
  return a;
}

/**
 * 渲染封面图
 * @param {Object} post - 博客文章对象
 * @returns {string} - 封面图HTML
 */
function renderCoverImage(post) {
  const hasCover = !!post.cover_img_url;

  if (!hasCover) {
    // 无图片：显示默认占位图（带文字说明）
    return `
      <div class="post-cover-image post-cover-placeholder">
        <svg width="32" height="32" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
        <span>暂无图片</span>
      </div>
    `;
  }

  // 有图片：直接加载（带错误处理）
  const imgUrl = post.cover_img_url;

  return `
    <div class="post-cover-image">
      <img
        src="${escapeHtml(imgUrl)}"
        alt="${escapeHtml(post.title)}"
        loading="lazy"
        onerror="this.style.display='none'; this.parentElement.classList.add('image-error'); this.parentElement.innerHTML='<svg width=\\'32\\' height=\\'32\\' viewBox=\\'0 0 24 24\\' fill=\\'none\\' xmlns=\\'http://www.w3.org/2000/svg\\'><path d=\\'M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z\\' stroke=\\'currentColor\\' stroke-width=\\'2\\' stroke-linecap=\\'round\\' stroke-linejoin=\\'round\\'/></svg><span style=\\'font-size: 11px; color: var(--muted); margin-top: 4px;\\'>图片加载失败</span>';"
      />
    </div>
  `;
}

async function loadCategories() {
  renderCategorySkeleton();

  const rows = await API.request('/api/posts/_meta/categories');
  const box = qs('#categoryList');
  box.innerHTML = '';

  if (!rows.length) {
    box.innerHTML = '<div class="text-sm" style="color: var(--muted)">暂无分类</div>';
    return;
  }

  for (const c of rows) {
    const btn = document.createElement('button');
    btn.className = 'pill';
    if (state.category === c.category) btn.classList.add('is-active');
    btn.innerHTML = `${escapeHtml(c.category)} <span style="opacity:.7">(${c.count})</span>`;
    btn.addEventListener('click', () => {
      state.category = c.category;
      state.page = 1;
      loadCategories(); // 重新渲染选中态
      loadPosts();
    });
    box.appendChild(btn);
  }
}

async function loadPosts() {
  renderPostSkeleton();

  const q = new URLSearchParams({
    page: String(state.page),
    limit: String(state.limit)
  });
  if (state.category) q.set('category', state.category);
  if (state.search) q.set('search', state.search);

  const data = await API.request(`/api/posts?${q.toString()}`);

  const list = qs('#postList');

  list.innerHTML = '';
  if (!data.items.length) {
    list.innerHTML = '<div class="card card-pad"><div class="text-sm" style="color: var(--muted)">暂无文章</div></div>';
  } else {
    for (const p of data.items) list.appendChild(postCard(p));
  }

  qs('#pageInfo').textContent = `第 ${data.page} / ${data.totalPages || 1} 页 · 共 ${data.total} 篇`;
  qs('#prevPage').disabled = data.page <= 1;
  qs('#nextPage').disabled = data.page >= (data.totalPages || 1);
}

// 搜索：聚焦高亮 + 输入轻微抖动反馈（节流，避免过于频繁）
let typingTimer = null;
qs('#searchInput').addEventListener('input', () => {
  const el = qs('#searchInput');
  if (typingTimer) return;
  el.classList.add('is-typing');
  typingTimer = setTimeout(() => {
    el.classList.remove('is-typing');
    typingTimer = null;
  }, 180);
});

qs('#searchBtn').addEventListener('click', () => {
  state.search = qs('#searchInput').value.trim();
  state.page = 1;
  loadPosts();
});

qs('#searchInput').addEventListener('keydown', (e) => {
  if (e.key === 'Enter') qs('#searchBtn').click();
});

qs('#prevPage').addEventListener('click', () => {
  state.page -= 1;
  loadPosts();
});

qs('#nextPage').addEventListener('click', () => {
  state.page += 1;
  loadPosts();
});

qs('#clearCategory').addEventListener('click', () => {
  state.category = '';
  state.page = 1;
  loadCategories();
  loadPosts();
});

(async function boot() {
  await loadCategories();
  await loadPosts();
})();
