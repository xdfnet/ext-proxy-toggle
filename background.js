// 默认兜底：fnos 上常驻的东方互联 SOCKS5（可在选项页改）
const DEFAULTS = { host: '192.168.100.6', port: 10808, enabled: false };

async function getCfg() {
  return { ...DEFAULTS, ...(await chrome.storage.sync.get(['host', 'port', 'enabled'])) };
}

// 启动/浏览器更新后按存档状态恢复代理（service worker 唤醒也走这里）
async function apply() {
  const c = await getCfg();
  if (c.enabled && c.host && c.port) {
    await chrome.proxy.settings.set({
      value: {
        mode: 'fixed_servers',
        rules: { singleProxy: { scheme: 'socks5', host: c.host, port: Number(c.port) } }
      },
      scope: 'regular'
    });
  } else {
    await chrome.proxy.settings.clear({ scope: 'regular' });
  }
  await paint(c.enabled);
}

async function paint(enabled) {
  await chrome.action.setBadgeText({ text: enabled ? 'ON' : '' });
  if (enabled) await chrome.action.setBadgeBackgroundColor({ color: '#1a7f37' });
  await chrome.action.setTitle({
    title: enabled ? 'Proxy Toggle：代理中（点击关闭）' : 'Proxy Toggle：直连（点击开启）'
  });
}

// 点图标：翻转开关
chrome.action.onClicked.addListener(async () => {
  const c = await getCfg();
  await chrome.storage.sync.set({ enabled: !c.enabled });
  await apply();
});

chrome.runtime.onStartup.addListener(apply);
chrome.runtime.onInstalled.addListener(apply);

// 选项页改了地址：代理开着就立即换新配置
chrome.storage.onChanged.addListener((changes, area) => {
  if (area === 'sync' && (changes.host || changes.port)) apply();
});
