// 文章详情：内容展示 + 点赞（动画/状态） + 评论 + 相关推荐

function getPostId() {
  const url = new URL(location.href);
  const id = url.searchParams.get('id');
  return id ? Number(id) : NaN;
}

function likedKey(id) {
  return `liked_post_${id}`;
}

function setLikeUI({ liked, likes }) {
  const btn = qs('#likeBtn');
  const count = qs('#likeCount');

  btn.classList.toggle('like-active', !!liked);
  btn.setAttribute('aria-pressed', String(!!liked));
  count.textContent = String(likes ?? 0);
}

function commentItem(c) {
  const div = document.createElement('div');
  div.className = 'card card-pad';
  div.style.padding = '12px';

  div.innerHTML = `
    <div class="flex items-center justify-between">
      <div class="text-sm font-semibold" style="letter-spacing:.2px">${escapeHtml(c.name)}</div>
      <div class="text-xs" style="color: var(--muted)">${escapeHtml(fmtDate(c.created_at))}</div>
    </div>
    <div class="mt-2 text-sm" style="color: var(--text); white-space: pre-wrap">${escapeHtml(c.content)}</div>
  `;
  return div;
}

function relatedCard(p) {
  const a = document.createElement('a');
  a.href = `/post?id=${encodeURIComponent(p.id)}`;
  a.className = 'card card-pad card-hover';
  a.style.display = 'block';
  a.style.textDecoration = 'none';
  a.style.color = 'inherit';

  a.innerHTML = `
    <div class="text-sm font-semibold" style="letter-spacing:.2px">${escapeHtml(p.title)}</div>
    <div class="mt-2 text-xs" style="color: var(--muted)">${escapeHtml(p.summary)}</div>
    <div class="mt-3 text-xs" style="color: var(--muted)">${escapeHtml(p.category)} · ${escapeHtml(fmtDate(p.created_at))}</div>
  `;
  return a;
}

function renderPostSkeleton() {
  qs('#title').textContent = '加载中…';
  qs('#content').innerHTML = `
    <div class="skeleton" style="height:18px; border-radius:9999px"></div>
    <div class="skeleton" style="height:18px; margin-top:10px; border-radius:9999px"></div>
    <div class="skeleton" style="height:220px; margin-top:14px"></div>
  `;
}

async function loadPost() {
  const id = getPostId();
  if (!Number.isFinite(id)) throw new Error('缺少文章 id');

  renderPostSkeleton();

  const p = await API.request(`/api/posts/${id}?incrementView=true`);
  document.title = `${p.title} · dilyar 的个人博客`;

  qs('#title').textContent = p.title;
  qs('#metaDate').textContent = `发布于 ${fmtDate(p.created_at)}`;
  qs('#metaCategory').textContent = `分类：${p.category}`;
  qs('#metaViews').textContent = `阅读：${p.views}`;
  qs('#metaLikes').textContent = `点赞：${p.likes}`;

  qs('#content').innerHTML = renderMarkdown(p.content);

  const liked = localStorage.getItem(likedKey(id)) === '1';
  setLikeUI({ liked, likes: p.likes });

  // 点赞按钮：首次点击才请求接口，随后走“已点赞”状态（不改后端逻辑）
  qs('#likeBtn').onclick = async () => {
    const already = localStorage.getItem(likedKey(id)) === '1';
    if (already) {
      toast('已点赞', '你已经点过赞了', 'info');
      return;
    }

    const btn = qs('#likeBtn');
    btn.disabled = true;

    try {
      const r = await API.request(`/api/posts/${id}/like`, { method: 'POST' });
      localStorage.setItem(likedKey(id), '1');

      qs('#metaLikes').textContent = `点赞：${r.likes}`;
      setLikeUI({ liked: true, likes: r.likes });

      // 动效：心形变色 + 数字跳动
      qs('#likeCount').classList.remove('like-pop');
      void qs('#likeCount').offsetWidth;
      qs('#likeCount').classList.add('like-pop');

      qs('#likeHint').textContent = '感谢支持';
      setTimeout(() => (qs('#likeHint').textContent = ''), 1200);
    } catch (err) {
      toast('点赞失败', err.message, 'error');
    } finally {
      btn.disabled = false;
    }
  };

  // 复制链接
  qs('#copyLink')?.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(location.href);
      toast('已复制', '文章链接已复制到剪贴板', 'success');
    } catch {
      toast('复制失败', '浏览器不支持剪贴板权限', 'error');
    }
  });

  return p;
}

async function loadComments() {
  const id = getPostId();
  const list = qs('#commentList');
  list.innerHTML = '<div class="skeleton" style="height:72px"></div>';

  const data = await API.request(`/api/posts/${id}/comments`);
  list.innerHTML = '';

  if (!data.items.length) {
    list.innerHTML = '<div class="text-sm" style="color: var(--muted)">暂无评论</div>';
    return;
  }

  for (const c of data.items) list.appendChild(commentItem(c));
}

async function submitComment() {
  const id = getPostId();
  const name = qs('#cName').value.trim();
  const content = qs('#cContent').value.trim();
  const btn = qs('#submitComment');

  qs('#commentError').textContent = '';

  btn.disabled = true;
  btn.classList.add('is-loading');
  btn.textContent = '提交中…';


  try {
    await API.request(`/api/posts/${id}/comments`, {
      method: 'POST',
      body: { name, content }
    });
    qs('#cContent').value = '';
    toast('评论已提交', '感谢你的留言', 'success');
    await loadComments();
  } catch (err) {
    qs('#commentError').textContent = err.message;
  } finally {
    btn.disabled = false;
    btn.classList.remove('is-loading');
    btn.textContent = '提交评论';
  }

}

async function loadRelated(current) {
  const box = qs('#relatedList');
  box.innerHTML = '';

  // 骨架
  for (let i = 0; i < 3; i++) {
    const s = document.createElement('div');
    s.className = 'skeleton';
    s.style.height = '120px';
    box.appendChild(s);
  }

  // 先按分类取，再兜底取最新
  let items = [];
  try {
    const q1 = new URLSearchParams({ page: '1', limit: '6', category: current.category });
    const r1 = await API.request(`/api/posts?${q1.toString()}`);
    items = r1.items.filter((p) => p.id !== current.id);
  } catch {
    items = [];
  }

  if (items.length < 3) {
    const q2 = new URLSearchParams({ page: '1', limit: '6' });
    const r2 = await API.request(`/api/posts?${q2.toString()}`);
    const more = r2.items.filter((p) => p.id !== current.id);
    // 去重
    const map = new Map();
    for (const p of [...items, ...more]) map.set(p.id, p);
    items = Array.from(map.values());
  }

  box.innerHTML = '';
  items.slice(0, 3).forEach((p) => box.appendChild(relatedCard(p)));
}

qs('#submitComment')?.addEventListener('click', submitComment);
qs('#refreshComments')?.addEventListener('click', loadComments);

(async function boot() {
  try {
    const p = await loadPost();
    await loadComments();
    await loadRelated(p);
  } catch (err) {
    toast('加载失败', err.message, 'error');
  }
})();
