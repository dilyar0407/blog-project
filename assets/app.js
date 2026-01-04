// 前端公共工具：API 请求封装、主题、全局交互（滚动/菜单/淡入）、Toast

const API = {
  base: '',
  tokenKey: 'blog_token',

  get token() {
    return localStorage.getItem(this.tokenKey) || '';
  },
  set token(v) {
    if (!v) localStorage.removeItem(this.tokenKey);
    else localStorage.setItem(this.tokenKey, v);
  },

  async request(path, { method = 'GET', body, auth = false } = {}) {
    const headers = { 'Content-Type': 'application/json' };
    if (auth && this.token) headers.Authorization = `Bearer ${this.token}`;

    const res = await fetch(this.base + path, {
      method,
      headers,
      body: body ? JSON.stringify(body) : undefined
    });

    const data = await res.json().catch(() => ({}));
    if (!res.ok || data.ok === false) {
      const msg = data?.error?.message || `请求失败：${res.status}`;
      const err = new Error(msg);
      err.details = data?.error?.details;
      throw err;
    }
    return data.data;
  }
};

function fmtDate(iso) {
  try {
    const d = new Date(iso);
    return d.toLocaleString();
  } catch {
    return iso;
  }
}

function qs(sel) {
  return document.querySelector(sel);
}

function qsa(sel) {
  return Array.from(document.querySelectorAll(sel));
}

function escapeHtml(s) {
  return String(s)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#039;');
}

// ===== Markdown 渲染（marked + DOMPurify） =====
function renderMarkdown(md) {
  if (!window.marked) return `<pre>${escapeHtml(md)}</pre>`;
  const html = window.marked.parse(md || '');
  if (window.DOMPurify) return window.DOMPurify.sanitize(html);
  return html;
}

// ===== Toast =====
function ensureToastHost() {
  let host = qs('#toastHost');
  if (!host) {
    host = document.createElement('div');
    host.id = 'toastHost';
    host.className = 'toast-host';
    document.body.appendChild(host);
  }
  return host;
}

function toast(title, desc, type = 'info', ttl = 2200) {
  const host = ensureToastHost();
  const el = document.createElement('div');
  el.className = 'toast';

  const color =
    type === 'success'
      ? 'color: var(--accent-green)'
      : type === 'error'
        ? 'color: var(--accent-red)'
        : 'color: var(--text)';

  el.innerHTML = `
    <div class="toast-title" style="${color}">${escapeHtml(title || '')}</div>
    ${desc ? `<div class="toast-desc">${escapeHtml(desc)}</div>` : ''}
  `;

  host.appendChild(el);
  setTimeout(() => {
    el.style.opacity = '0';
    el.style.transform = 'translateY(6px)';
    el.style.transition = 'all 140ms ease';
    setTimeout(() => el.remove(), 180);
  }, ttl);
}

// ===== 通用交互：页面淡入、导航滚动效果、回到顶部、移动端菜单 =====
function initPageMotion() {
  // 关键：避免白屏突兀，首帧后淡入
  requestAnimationFrame(() => {
    document.body.classList.add('page-ready');
  });
}

function initHeaderScroll() {
  const header = qs('.app-header');
  if (!header) return;

  const onScroll = () => {
    header.classList.toggle('is-scrolled', window.scrollY > 8);
  };

  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });
}

function initBackToTop() {
  const btn = qs('#backToTop');
  if (!btn) return;

  const onScroll = () => {
    btn.classList.toggle('is-show', window.scrollY > 300);
  };

  btn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });
}

function initMobileNav() {
  const toggle = qs('[data-nav-toggle]');
  const panel = qs('[data-nav-panel]');
  if (!toggle || !panel) return;

  toggle.addEventListener('click', () => {
    panel.classList.toggle('is-open');
    const open = panel.classList.contains('is-open');
    toggle.setAttribute('aria-expanded', String(open));
  });
}

window.API = API;
window.qs = qs;
window.qsa = qsa;
window.escapeHtml = escapeHtml;
window.fmtDate = fmtDate;
window.renderMarkdown = renderMarkdown;
window.toast = toast;
window.initPageMotion = initPageMotion;
window.initHeaderScroll = initHeaderScroll;
window.initBackToTop = initBackToTop;
window.initMobileNav = initMobileNav;
