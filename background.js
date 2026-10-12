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

async function paint(enabled) {
  await chrome.action.setBadgeText({ text: enabled ? 'ON' : '' });
  if (enabled) await chrome.action.setBadgeBackgroundColor({ color: '#1a7f37' });
  await chrome.action.setTitle({
    title: enabled ? 'Proxy Toggle：代理中（点击关闭）' : 'Proxy Toggle：直连（点击开启）'
  });
}

// 点图标：翻转开关
chrome.action.onClicked.addListener(async () => {
  await chrome.storage.local.set({ enabled: !(await isEnabled()) });
  await apply();
});

chrome.runtime.onStartup.addListener(apply);
chrome.runtime.onInstalled.addListener(apply);
