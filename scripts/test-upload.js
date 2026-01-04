/*
 * 自检脚本：验证图片上传链路是否通。
 * - 启动 server/app.js
 * - 登录获取 token
 * - 上传 1x1 PNG
 * - 访问返回的图片 URL
 * - 删除图片
 */

const { spawn } = require('child_process');

function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

async function waitFor(url, timeoutMs = 8000) {
  const start = Date.now();
  // eslint-disable-next-line no-constant-condition
  while (true) {
    try {
      const r = await fetch(url, { method: 'GET' });
      if (r.ok) return true;
    } catch {
      // ignore
    }

    if (Date.now() - start > timeoutMs) return false;
    await sleep(250);
  }
}

async function main() {
  const server = spawn(process.execPath, ['server/app.js'], {
    stdio: ['ignore', 'pipe', 'pipe']
  });

  let logs = '';
  server.stdout.on('data', (d) => (logs += d.toString()));
  server.stderr.on('data', (d) => (logs += d.toString()));

  try {
    const ok = await waitFor('http://localhost:3000/', 10000);
    if (!ok) throw new Error('服务未在 10s 内启动：' + logs.slice(-500));

    // 1) 登录
    const loginRes = await fetch('http://localhost:3000/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: 'admin', password: 'admin123' })
    });

    const loginJson = await loginRes.json().catch(() => ({}));
    if (!loginRes.ok || loginJson.ok === false) {
      throw new Error('登录失败：' + JSON.stringify(loginJson));
    }

    const token = loginJson?.data?.token;
    if (!token) throw new Error('登录响应缺少 token');

    // 2) 构造 1x1 PNG
    const b64 = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO6W2fcAAAAASUVORK5CYII=';
    const buf = Buffer.from(b64, 'base64');
    const blob = new Blob([buf], { type: 'image/png' });

    // 3) multipart 上传
    const fd = new FormData();
    fd.append('images', blob, 'test.png');

    const upRes = await fetch('http://localhost:3000/api/uploads/images', {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}` },
      body: fd
    });

    const upJson = await upRes.json().catch(() => ({}));
    if (!upRes.ok || upJson.ok === false) {
      throw new Error('上传失败：' + JSON.stringify(upJson));
    }

    const item = upJson?.data?.items?.[0];
    if (!item?.url || !item?.path) throw new Error('上传成功但返回缺少 url/path：' + JSON.stringify(upJson));

    // 4) 访问图片
    const imgRes = await fetch('http://localhost:3000' + item.url);
    if (!imgRes.ok) throw new Error(`图片 URL 无法访问：${item.url} status=${imgRes.status}`);

    // 5) 删除
    const delRes = await fetch('http://localhost:3000/api/uploads/images', {
      method: 'DELETE',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ path: item.path })
    });

    const delJson = await delRes.json().catch(() => ({}));
    if (!delRes.ok || delJson.ok === false) {
      throw new Error('删除失败：' + JSON.stringify(delJson));
    }

    console.log('[OK] 上传/访问/删除 全流程通过');
    console.log('url=', item.url);
    console.log('path=', item.path);
  } finally {
    server.kill('SIGTERM');
  }
}

main().catch((e) => {
  console.error('[FAIL]', e?.message || e);
  process.exitCode = 1;
});
