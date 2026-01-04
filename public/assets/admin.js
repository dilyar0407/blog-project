// 后台：登录、文章 CRUD、评论删除
// 交互优化：左侧菜单 tab、表格风列表、编辑弹窗、按钮加载态

// 编辑页滚动检测
let editorScrollHandler = null;

// 初始化编辑页滚动检测
function initEditorScroll() {
  const modalBody = document.querySelector('.modal-body');
  if (!modalBody) return;

  // 显示/隐藏回到顶部按钮
  editorScrollHandler = () => {
    const scrollTop = modalBody.scrollTop;
    const shouldShow = scrollTop > 200;
    els.editorBackToTop?.classList.toggle('is-visible', shouldShow);
  };

  modalBody.addEventListener('scroll', editorScrollHandler, { passive: true });
}

// 清理编辑页滚动检测
function cleanupEditorScroll() {
  const modalBody = document.querySelector('.modal-body');
  if (modalBody && editorScrollHandler) {
    modalBody.removeEventListener('scroll', editorScrollHandler);
  }
  editorScrollHandler = null;
}

const els = {
  loginPanel: qs('#loginPanel'),
  adminPanel: qs('#adminPanel'),
  loginError: qs('#loginError'),

  username: qs('#username'),
  password: qs('#password'),
  loginBtn: qs('#loginBtn'),

  logoutBtn: qs('#logoutBtn'),
  logoutBtnMobile: qs('#logoutBtnMobile'),

  statusFilter: qs('#statusFilter'),
  refreshBtn: qs('#refreshBtn'),
  newPostBtn: qs('#newPostBtn'),
  adminPostList: qs('#adminPostList'),

  refreshCommentsBtn: qs('#refreshCommentsBtn'),
  adminCommentList: qs('#adminCommentList'),

  adminTitle: qs('#adminTitle'),
  adminSubtitle: qs('#adminSubtitle'),
  tabPosts: qs('#tabPosts'),
  tabComments: qs('#tabComments'),

  editorModal: qs('#editorModal'),
  editorTitle: qs('#editorTitle'),
  editorError: qs('#editorError'),
  preview: qs('#preview'),
  previewContent: qs('#previewContent'),

  pTitle: qs('#pTitle'),
  pSummary: qs('#pSummary'),
  pCategory: qs('#pCategory'),
  pStatus: qs('#pStatus'),
  pContent: qs('#pContent'),

  savePostBtn: qs('#savePostBtn'),
  deletePostBtn: qs('#deletePostBtn'),
  previewBtn: qs('#previewBtn'),
  closeEditor: qs('#closeEditor'),
  saveHint: qs('#saveHint'),

  // 图片上传
  imgInput: qs('#imgInput'),
  dropzone: qs('#dropzone'),
  uploadList: qs('#uploadList'),

  // 编辑页回到顶部
  editorBackToTop: qs('#editorBackToTop')
};


let currentPostId = null;
let currentTab = 'posts';

// ===== 图片上传状态（仅用于“当前编辑会话”） =====
// 说明：
// - 上传成功后会立即插入 Markdown 图片语法到正文
// - 若在保存文章前删除，可调用后端删除接口清理文件
let uploadItems = [];


function showAdmin() {
  els.loginPanel.classList.add('hidden');
  els.adminPanel.classList.remove('hidden');
}

function showLogin() {
  els.loginPanel.classList.remove('hidden');
  els.adminPanel.classList.add('hidden');
}

function setTab(tab) {
  currentTab = tab;

  qsa('[data-admin-tab]').forEach((b) => {
    b.classList.toggle('is-active', b.getAttribute('data-admin-tab') === tab);
  });

  els.tabPosts.classList.toggle('hidden', tab !== 'posts');
  els.tabComments.classList.toggle('hidden', tab !== 'comments');

  if (tab === 'posts') {
    els.adminTitle.textContent = '文章管理';
    els.adminSubtitle.textContent = '查看、编辑、发布文章。';
    els.statusFilter.disabled = false;
    els.newPostBtn.disabled = false;
    els.refreshBtn.disabled = false;
  } else {
    els.adminTitle.textContent = '评论管理';
    els.adminSubtitle.textContent = '审核、删除评论。';
    // 评论 tab 下不隐藏筛选，但禁用避免误解
    els.statusFilter.disabled = true;
    els.newPostBtn.disabled = true;
    els.refreshBtn.disabled = true;
  }
}

function openModal() {
  els.editorModal.classList.add('is-open');
  els.editorModal.setAttribute('aria-hidden', 'false');
  document.body.classList.add('modal-open'); // 使用class控制
  // 启动滚动检测
  initEditorScroll();
}

function closeModal() {
  els.editorModal.classList.remove('is-open');
  els.editorModal.setAttribute('aria-hidden', 'true');
  document.body.classList.remove('modal-open');
  // 清理滚动检测
  cleanupEditorScroll();
}

function openEditor(post) {
  els.preview.classList.add('hidden');
  els.editorError.textContent = '';
  els.saveHint.textContent = '';

  // 新开一次编辑会话：清空上传区（避免上次残留）
  resetUploadUI();

  currentPostId = post?.id ?? null;
  els.editorTitle.textContent = currentPostId ? `编辑文章 #${currentPostId}` : '新增文章';

  els.pTitle.value = post?.title ?? '';
  els.pSummary.value = post?.summary ?? '';
  els.pCategory.value = post?.category ?? '';
  els.pStatus.value = post?.status ?? 'published';
  els.pContent.value = post?.content ?? '';

  els.deletePostBtn.style.display = currentPostId ? '' : 'none';
  openModal();
}


function closeEditor() {
  closeModal();
  currentPostId = null;
}

function iconBtn(svg, title) {
  return `<button class="icon-btn" type="button" title="${escapeHtml(title)}">${svg}</button>`;
}

function postRow(p) {
  const div = document.createElement('div');
  div.className = 'table-row';

  const editSvg = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M12 20h9" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L8 18l-4 1 1-4 11.5-11.5Z" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  const viewSvg = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z" stroke="currentColor" stroke-width="2"/><path d="M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z" stroke="currentColor" stroke-width="2"/></svg>`;

  div.innerHTML = `
    <div>
      <div class="text-sm font-semibold" style="letter-spacing:.2px">${escapeHtml(p.title)}</div>
      <div class="mt-1 text-xs" style="color: var(--muted)">${escapeHtml(p.summary)}</div>
      <div class="mt-2 text-xs" style="color: var(--muted)">${escapeHtml(p.category)} · ${escapeHtml(p.status)} · ${escapeHtml(fmtDate(p.created_at))}</div>
    </div>
    <div class="table-actions">
      ${iconBtn(editSvg, '编辑')}
      <a class="icon-btn" href="/post?id=${p.id}" target="_blank" title="查看" style="text-decoration:none; display:inline-flex; align-items:center; justify-content:center">${viewSvg}</a>
    </div>
  `;

  const editBtn = div.querySelector('button.icon-btn');
  editBtn.addEventListener('click', async () => {
    try {
      const full = await API.request(`/api/posts/${p.id}?incrementView=false`, { auth: true });
      openEditor(full);
    } catch (err) {
      toast('加载失败', err.message, 'error');
    }
  });

  return div;
}

function commentRow(c) {
  const div = document.createElement('div');
  div.className = 'table-row';

  const delSvg = `<svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M3 6h18" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><path d="M8 6V4h8v2" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><path d="M6 6l1 16h10l1-16" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>`;

  div.innerHTML = `
    <div>
      <div class="text-sm"><span style="font-weight:600">${escapeHtml(c.name)}</span> <span style="color: var(--muted)">评论于</span> <span style="font-weight:600">${escapeHtml(c.post_title || ('#' + c.post_id))}</span></div>
      <div class="mt-2 text-sm" style="white-space:pre-wrap; color: var(--text)">${escapeHtml(c.content)}</div>
      <div class="mt-2 text-xs" style="color: var(--muted)">${escapeHtml(fmtDate(c.created_at))}</div>
    </div>
    <div class="table-actions">
      <button class="icon-btn" type="button" title="删除评论" aria-label="删除评论">${delSvg}</button>
    </div>
  `;

  div.querySelector('button.icon-btn').addEventListener('click', async () => {
    if (!confirm('确认删除该评论？')) return;
    try {
      await API.request(`/api/comments/${c.id}`, { method: 'DELETE', auth: true });
      toast('已删除', '评论已删除', 'success');
      await loadComments();
    } catch (err) {
      toast('删除失败', err.message, 'error');
    }
  });

  return div;
}

function renderTableSkeleton(el, rows = 6) {
  el.innerHTML = '';
  for (let i = 0; i < rows; i++) {
    const r = document.createElement('div');
    r.className = 'table-row';
    r.innerHTML = `
      <div>
        <div class="skeleton" style="height:14px; border-radius:9999px"></div>
        <div class="skeleton" style="height:12px; margin-top:10px; border-radius:9999px"></div>
        <div class="skeleton" style="height:12px; margin-top:10px; width:60%; border-radius:9999px"></div>
      </div>
      <div class="table-actions">
        <div class="skeleton" style="width:38px; height:38px; border-radius:8px"></div>
        <div class="skeleton" style="width:38px; height:38px; border-radius:8px"></div>
      </div>
    `;
    el.appendChild(r);
  }
}

async function loadPosts() {
  renderTableSkeleton(els.adminPostList, 7);

  const q = new URLSearchParams({ page: '1', limit: '50', status: els.statusFilter.value });
  try {
    const data = await API.request(`/api/posts?${q.toString()}`, { auth: true });
    els.adminPostList.innerHTML = '';

    if (!data.items.length) {
      els.adminPostList.innerHTML = '<div class="table-row"><div class="text-sm" style="color: var(--muted)">暂无文章</div><div></div></div>';
      return;
    }

    for (const p of data.items) els.adminPostList.appendChild(postRow(p));
  } catch (err) {
    els.adminPostList.innerHTML = '<div class="table-row"><div class="text-sm" style="color: var(--muted)">加载失败</div><div></div></div>';
    toast('加载失败', err.message, 'error');
  }
}

async function loadComments() {
  renderTableSkeleton(els.adminCommentList, 6);

  try {
    const data = await API.request('/api/admin/comments?page=1&limit=30', { auth: true });
    els.adminCommentList.innerHTML = '';

    if (!data.items.length) {
      els.adminCommentList.innerHTML = '<div class="table-row"><div class="text-sm" style="color: var(--muted)">暂无评论</div><div></div></div>';
      return;
    }

    for (const c of data.items) els.adminCommentList.appendChild(commentRow(c));
  } catch (err) {
    els.adminCommentList.innerHTML = '<div class="table-row"><div class="text-sm" style="color: var(--muted)">加载失败</div><div></div></div>';
    toast('加载失败', err.message, 'error');
  }
}

async function login() {
  els.loginError.textContent = '';

  const username = els.username.value.trim();
  const password = els.password.value.trim();

  els.loginBtn.disabled = true;
  els.loginBtn.classList.add('is-loading');
  els.loginBtn.textContent = '登录中…';


  try {
    const data = await API.request('/api/auth/login', { method: 'POST', body: { username, password } });
    API.token = data.token;

    showAdmin();
    toast('登录成功', '欢迎回来', 'success');

    setTab('posts');
    await loadPosts();
    await loadComments();
  } catch (err) {
    els.loginError.textContent = err.message;
  } finally {
    els.loginBtn.disabled = false;
    els.loginBtn.classList.remove('is-loading');
    els.loginBtn.textContent = '登录';
  }

}

function logout() {
  API.token = '';
  showLogin();
  closeEditor();
  toast('已退出', '', 'info');
}

async function savePost() {
  els.editorError.textContent = '';
  els.saveHint.textContent = '';

  const body = {
    title: els.pTitle.value.trim(),
    summary: els.pSummary.value.trim(),
    category: els.pCategory.value.trim(),
    status: els.pStatus.value,
    content: els.pContent.value
  };

  // 验证必填字段
  if (!body.title) {
    els.editorError.textContent = '请输入标题';
    els.pTitle.focus();
    return;
  }
  if (!body.summary) {
    els.editorError.textContent = '请输入摘要';
    els.pSummary.focus();
    return;
  }
  if (!body.category) {
    els.editorError.textContent = '请选择分类';
    els.pCategory.focus();
    return;
  }
  if (!body.content) {
    els.editorError.textContent = '请输入内容';
    els.pContent.focus();
    return;
  }

  els.savePostBtn.disabled = true;
  els.savePostBtn.classList.add('is-loading');
  els.savePostBtn.textContent = '保存中…';


  try {
    if (currentPostId) {
      await API.request(`/api/posts/${currentPostId}`, { method: 'PUT', body, auth: true });
      toast('已保存', `文章 #${currentPostId} 更新成功`, 'success');
    } else {
      const created = await API.request('/api/posts', { method: 'POST', body, auth: true });
      currentPostId = created.id;
      toast('已创建', `文章 #${currentPostId} 创建成功`, 'success');
      els.deletePostBtn.style.display = '';
    }

    els.saveHint.textContent = '已保存';
    await loadPosts();
  } catch (err) {
    els.editorError.textContent = err.message;
  } finally {
    els.savePostBtn.disabled = false;
    els.savePostBtn.classList.remove('is-loading');
    els.savePostBtn.textContent = '保存';
  }

}

async function deletePost() {
  if (!currentPostId) return;
  if (!confirm('确认删除该文章？（评论也会被级联删除）')) return;

  els.deletePostBtn.disabled = true;
  els.deletePostBtn.classList.add('is-loading');
  els.deletePostBtn.textContent = '删除中…';


  try {
    await API.request(`/api/posts/${currentPostId}`, { method: 'DELETE', auth: true });
    toast('已删除', `文章 #${currentPostId} 已删除`, 'success');
    closeEditor();
    await loadPosts();
  } catch (err) {
    els.editorError.textContent = err.message;
  } finally {
    els.deletePostBtn.disabled = false;
    els.deletePostBtn.classList.remove('is-loading');
    els.deletePostBtn.textContent = '删除';
  }

}

function togglePreview() {
  const md = els.pContent.value;
  els.previewContent.innerHTML = renderMarkdown(md);
  els.preview.classList.toggle('hidden');
}

// ===== 图片上传（拖拽/多选/进度/预览/删除） =====
function resetUploadUI() {
  uploadItems.forEach((it) => {
    if (it.previewObjectUrl) URL.revokeObjectURL(it.previewObjectUrl);
  });
  uploadItems = [];
  if (els.uploadList) els.uploadList.innerHTML = '';
  // 重置滚动状态
  if (els.uploadList) els.uploadList.classList.remove('has-scroll');
}

function insertAtCursor(textarea, text) {
  if (!textarea) return;
  textarea.focus();

  const start = textarea.selectionStart ?? textarea.value.length;
  const end = textarea.selectionEnd ?? textarea.value.length;
  const before = textarea.value.slice(0, start);
  const after = textarea.value.slice(end);
  textarea.value = before + text + after;

  const pos = start + text.length;
  textarea.selectionStart = pos;
  textarea.selectionEnd = pos;
}

function insertImageMarkdown(url) {
  // Markdown 图片语法：![](url)
  const md = `\n\n![](${url})\n\n`;
  insertAtCursor(els.pContent, md);
}

function removeImageMarkdown(url) {
  const token = `![](${url})`;
  const v = els.pContent.value || '';
  const idx = v.indexOf(token);
  if (idx < 0) return;

  // 尽量把附近多余空行一起抹掉，保持正文干净
  const left = v.slice(0, idx);
  const right = v.slice(idx + token.length);
  els.pContent.value = (left + right).replace(/\n{3,}/g, '\n\n');
}

function validateImageFile(file) {
  // 兼容：部分移动端浏览器 file.type 可能为空，或返回 image/jpg、image/x-png 等
  const type = (file.type || '').toLowerCase();
  const name = (file.name || '').toLowerCase();

  const extOk = name.endsWith('.jpg') || name.endsWith('.jpeg') || name.endsWith('.png') || name.endsWith('.webp');
  const typeOk =
    type === 'image/jpeg' ||
    type === 'image/jpg' ||
    type === 'image/pjpeg' ||
    type === 'image/png' ||
    type === 'image/x-png' ||
    type === 'image/webp' ||
    type === '';

  if (!(typeOk && extOk)) return '仅允许 JPG/PNG/WEBP 图片';
  if (file.size > 5 * 1024 * 1024) return '图片大小超过 5MB';
  return '';
}


function renderUploadItem(it) {
  const div = document.createElement('div');
  div.className = 'upload-item';
  div.dataset.uploadId = it.id;

  const okSvg = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M20 6L9 17l-5-5" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  const errSvg = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg"><path d="M12 9v4" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><path d="M12 17h.01" stroke="currentColor" stroke-width="2" stroke-linecap="round"/><path d="M10.3 4.3h3.4l7.3 12.7a2 2 0 0 1-1.7 3H4.7a2 2 0 0 1-1.7-3l7.3-12.7Z" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg>`;

  div.innerHTML = `
    <div class="upload-thumb">
      <img alt="upload" src="${escapeHtml(it.previewUrl || '')}" />
      <div class="upload-badge ${it.status === 'success' ? 'is-ok' : it.status === 'error' ? 'is-err' : ''}">
        ${it.status === 'success' ? okSvg : it.status === 'error' ? errSvg : ''}
      </div>
    </div>
    <div class="upload-meta">
      <div class="upload-name">${escapeHtml(it.name)}</div>
      <div class="progress" aria-label="上传进度">
        <div class="bar" style="width:${it.progress || 0}%"></div>
      </div>
      <div class="mt-2 text-xs" style="color:${it.status === 'error' ? 'var(--accent-red)' : it.status === 'success' ? 'var(--accent-green)' : 'var(--muted)'}">
        ${escapeHtml(it.statusText || '')}
      </div>
      <div class="upload-actions">
        <button class="btn ${it.status === 'error' ? 'btn-primary' : 'btn-ghost'}" type="button" data-upload-action="retry" ${it.status === 'error' ? '' : 'disabled'}>重试</button>
        <button class="btn btn-danger" type="button" data-upload-action="delete">删除</button>
      </div>
    </div>
  `;

  div.querySelector('[data-upload-action="retry"]').addEventListener('click', () => {
    retryUpload(it.id);
  });

  div.querySelector('[data-upload-action="delete"]').addEventListener('click', () => {
    deleteUpload(it.id);
  });

  return div;
}

function upsertUploadItem(it) {
  if (!els.uploadList) return;
  const existed = els.uploadList.querySelector(`[data-upload-id="${it.id}"]`);
  const node = renderUploadItem(it);
  if (existed) existed.replaceWith(node);
  else els.uploadList.prepend(node);

  // 检测是否需要显示滚动提示
  checkUploadScroll();
}

// 检测上传列表是否需要滚动
function checkUploadScroll() {
  if (!els.uploadList) return;
  const hasScroll = els.uploadList.scrollHeight > els.uploadList.clientHeight;
  els.uploadList.classList.toggle('has-scroll', hasScroll);
}

function xhrUploadImage(file, onProgress) {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();

    // 关键诊断：若页面不是通过 http(s) 打开（例如 file://），请求会直接失败
    if (location.protocol !== 'http:' && location.protocol !== 'https:') {
      return reject(new Error('当前页面不是通过 http(s) 打开，请通过Web服务器访问'));
    }

    xhr.open('POST', '/api/uploads/images');
    xhr.timeout = 20000;

    if (API.token) xhr.setRequestHeader('Authorization', `Bearer ${API.token}`);

    xhr.upload.addEventListener('progress', (e) => {
      if (!e.lengthComputable) return;
      const pct = Math.round((e.loaded / e.total) * 100);
      onProgress(pct);
    });

    xhr.addEventListener('load', () => {
      const text = xhr.responseText || '';

      // 优先解析 JSON；若不是 JSON，则把状态码+片段抛出，方便你定位（例如被代理返回了 HTML 错误页）
      let json = null;
      try {
        json = JSON.parse(text || '{}');
      } catch {
        const snippet = text ? text.slice(0, 180).replace(/\s+/g, ' ') : '(empty)';
        return reject(new Error(`上传响应解析失败：HTTP ${xhr.status} ${snippet}`));
      }

      if (xhr.status >= 400 || json.ok === false) {
        const msg = json?.error?.message || `上传失败：HTTP ${xhr.status}`;
        return reject(new Error(msg));
      }

      const item = json?.data?.items?.[0];
      if (!item || !item.url) return reject(new Error('上传成功但返回数据异常'));
      resolve(item);
    });

    xhr.addEventListener('timeout', () => reject(new Error('网络超时（20s）')));
    xhr.addEventListener('error', () => reject(new Error('网络错误（请检查服务是否启动/端口是否正确）')));

    const fd = new FormData();
    fd.append('images', file);
    xhr.send(fd);
  });
}


async function uploadOne(it) {
  it.status = 'uploading';
  it.progress = 0;
  it.statusText = '上传中…';
  upsertUploadItem(it);

  // 关键：上传接口需要管理员鉴权，未登录时给出明确提示
  if (!API.token) {
    it.status = 'error';
    it.statusText = '未登录后台（请先登录管理员账号）';
    upsertUploadItem(it);
    toast('上传失败', '请先登录后台', 'error');
    return;
  }

  try {
    const r = await xhrUploadImage(it.file, (pct) => {

      it.progress = pct;
      it.statusText = `上传中… ${pct}%`;
      upsertUploadItem(it);
    });

    it.status = 'success';
    it.progress = 100;
    it.statusText = '上传成功，已插入到正文';
    it.server = r;

    // 切换预览为线上 URL
    it.previewUrl = r.url;

    upsertUploadItem(it);

    insertImageMarkdown(r.url);
    toast('上传成功', '图片已插入到正文', 'success');
  } catch (err) {
    it.status = 'error';
    it.statusText = err.message;
    upsertUploadItem(it);
    // 关键：把更具体的失败原因吐到提示，方便定位
    toast('上传失败', err.message, 'error', 4200);
    console.error('[upload] failed', err);

  }
}

function enqueueFiles(files) {
  if (!files || !files.length) return;

  const list = Array.from(files);
  const valid = [];

  for (const f of list) {
    const msg = validateImageFile(f);
    if (msg) {
      toast('文件不合法', `${f.name}：${msg}`, 'error');
      continue;
    }
    valid.push(f);
  }

  for (const f of valid) {
    const id = `${Date.now()}-${Math.random().toString(16).slice(2)}`;
    const previewObjectUrl = URL.createObjectURL(f);

    const it = {
      id,
      file: f,
      name: f.name,
      previewObjectUrl,
      previewUrl: previewObjectUrl,
      progress: 0,
      status: 'uploading',
      statusText: '等待上传…',
      server: null
    };

    uploadItems.unshift(it);
    upsertUploadItem(it);

    // 逐个上传：更简单也更稳定，进度 UI 更清晰
    uploadOne(it);
  }
}

function findUpload(id) {
  return uploadItems.find((x) => x.id === id);
}

function retryUpload(id) {
  const it = findUpload(id);
  if (!it) return;
  uploadOne(it);
}

async function deleteUpload(id) {
  const it = findUpload(id);
  if (!it) return;

  // 已成功上传：调用后端删除
  if (it.server?.path) {
    try {
      await API.request('/api/uploads/images', { method: 'DELETE', body: { path: it.server.path }, auth: true });
      removeImageMarkdown(it.server.url);
      toast('已删除', '图片文件已删除', 'success');
    } catch (err) {
      toast('删除失败', err.message, 'error');
      return;
    }
  }

  if (it.previewObjectUrl) URL.revokeObjectURL(it.previewObjectUrl);
  uploadItems = uploadItems.filter((x) => x.id !== id);

  const node = els.uploadList?.querySelector(`[data-upload-id="${id}"]`);
  if (node) node.remove();

  // 删除后重新检测滚动状态
  checkUploadScroll();
}


// ===== 事件绑定 =====
els.loginBtn?.addEventListener('click', login);
els.password?.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') login();
});

els.logoutBtn?.addEventListener('click', logout);
els.logoutBtnMobile?.addEventListener('click', logout);

els.refreshBtn?.addEventListener('click', loadPosts);
els.statusFilter?.addEventListener('change', loadPosts);
els.newPostBtn?.addEventListener('click', () => openEditor(null));
els.refreshCommentsBtn?.addEventListener('click', loadComments);

els.savePostBtn?.addEventListener('click', savePost);
els.deletePostBtn?.addEventListener('click', deletePost);
els.previewBtn?.addEventListener('click', togglePreview);
els.closeEditor?.addEventListener('click', closeEditor);

// 图片上传：选择文件
els.imgInput?.addEventListener('change', (e) => {
  const files = e.target.files;
  // 允许重复选择同一张图片
  e.target.value = '';
  enqueueFiles(files);
});

// 图片上传：点击/拖拽
els.dropzone?.addEventListener('click', () => {
  els.imgInput?.click();
});

els.dropzone?.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' || e.key === ' ') {
    e.preventDefault();
    els.imgInput?.click();
  }
});

['dragenter', 'dragover'].forEach((evt) => {
  els.dropzone?.addEventListener(evt, (e) => {
    e.preventDefault();
    e.stopPropagation();
    els.dropzone.classList.add('is-dragover');
  });
});

['dragleave', 'drop'].forEach((evt) => {
  els.dropzone?.addEventListener(evt, (e) => {
    e.preventDefault();
    e.stopPropagation();
    els.dropzone.classList.remove('is-dragover');
  });
});

els.dropzone?.addEventListener('drop', (e) => {
  const files = e.dataTransfer?.files;
  enqueueFiles(files);
});

// 点击遮罩关闭弹窗

qsa('[data-modal-close]').forEach((el) => {
  el.addEventListener('click', closeEditor);
});

// Tab 切换
qsa('[data-admin-tab]').forEach((b) => {
  b.addEventListener('click', async () => {
    const tab = b.getAttribute('data-admin-tab');
    setTab(tab);
    if (tab === 'posts') await loadPosts();
    if (tab === 'comments') await loadComments();
  });
});

// 编辑页回到顶部按钮
els.editorBackToTop?.addEventListener('click', () => {
  const modalBody = document.querySelector('.modal-body');
  if (modalBody) {
    modalBody.scrollTo({ top: 0, behavior: 'smooth' });
  }
});

(function boot() {
  // 未登录：默认隐藏管理区
  if (API.token) {
    showAdmin();
    setTab('posts');
    loadPosts().catch(() => {});
    loadComments().catch(() => {});
  } else {
    showLogin();
  }
})();
