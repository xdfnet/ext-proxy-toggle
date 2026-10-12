const $ = (id) => document.getElementById(id);
const DEFAULTS = { host: '192.168.100.6', port: 10808 };

async function load() {
  const c = { ...DEFAULTS, ...(await chrome.storage.sync.get(['host', 'port'])) };
  $('host').value = c.host;
  $('port').value = c.port;
}

// 改完即存；background 监听 storage 变化，代理开着会立即套用新地址
async function save() {
  const host = $('host').value.trim();
  const port = Number($('port').value);
  if (!host || !port) return;
  await chrome.storage.sync.set({ host, port });
  $('status').textContent = '已保存';
  setTimeout(() => ($('status').textContent = ''), 1500);
}

$('host').addEventListener('change', save);
$('port').addEventListener('change', save);
load();
