// 代理地址写死在这里，要换直接改
const PROXY = { scheme: 'socks5', host: '192.168.100.6', port: 10808 };

async function isEnabled() {
  return Boolean((await chrome.storage.local.get('enabled')).enabled);
}

// 启动/worker 唤醒后按存档状态恢复
async function apply() {
  const enabled = await isEnabled();
  if (enabled) {
    await chrome.proxy.settings.set({
      value: { mode: 'fixed_servers', rules: { singleProxy: PROXY } },
      scope: 'regular'
    });
  } else {
    await chrome.proxy.settings.clear({ scope: 'regular' });
  }
  await paint(enabled);
}

// service worker 无 DOM，用 OffscreenCanvas 画圆：关=灰环，开=蓝实心圆（与翻译插件同色）
function makeIcon(size, enabled) {
  const c = new OffscreenCanvas(size, size);
  const ctx = c.getContext('2d');
  ctx.lineWidth = size / 8;
  ctx.strokeStyle = '#9aa0a6';
  ctx.fillStyle = '#1b8aee';
  ctx.beginPath();
  ctx.arc(size / 2, size / 2, size * 0.32, 0, Math.PI * 2);
  if (enabled) {
    ctx.fill();
    ctx.stroke();
  } else {
    ctx.stroke();
  }
  return ctx.getImageData(0, 0, size, size);
}

async function paint(enabled) {
  await chrome.action.setIcon({ imageData: { 16: makeIcon(16, enabled), 32: makeIcon(32, enabled) } });
  await chrome.action.setTitle({
    title: enabled ? 'Proxy Toggle：代理中（点击关闭）' : 'Proxy Toggle：直连（点击开启）'
  });
}

// 点图标：翻转开关（互斥，防快速连点丢失一次切换）
let busy = false;
chrome.action.onClicked.addListener(async () => {
  if (busy) return;
  busy = true;
  try {
    await chrome.storage.local.set({ enabled: !(await isEnabled()) });
    await apply();
  } finally {
    busy = false;
  }
});

chrome.runtime.onStartup.addListener(apply);
chrome.runtime.onInstalled.addListener(apply);
