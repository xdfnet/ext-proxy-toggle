# Proxy Toggle

极简 Chrome SOCKS5 代理开关：点工具栏图标，在**直连 ↔ 代理**间一键切换。

无构建、无依赖、无第三方库，共 4 个文件。

## 安装

1. 打开 `chrome://extensions`，右上角开启「开发者模式」
2. 点「加载已解压的扩展程序」，选择本目录
3. 建议把图标固定到工具栏（点地址栏右侧拼图图标 → 图钉）

## 使用

- **点图标**：开启/关闭代理。开启时图标上显示绿色 `ON` 徽标
- **改代理地址**：右键图标 → 「选项」，填主机和端口，失焦自动保存
- 默认地址是 `192.168.100.6:10808`（fnos 常驻 SOCKS5），配置存在 `chrome.storage.sync`

## 原理

- MV3 service worker（`background.js`）用 `chrome.proxy.settings` 写入/清除 `fixed_servers` 模式的 `socks5` 单代理
- 状态存 `chrome.storage.sync`，浏览器重启自动恢复
- `storage.onChanged` 监听配置变更：代理开着时改地址立即生效

## 文件

| 文件 | 作用 |
|---|---|
| `manifest.json` | MV3 清单，申请 `proxy` / `storage` 权限 |
| `background.js` | 点击切换、代理下发、徽标状态、重启恢复 |
| `options.html` / `options.js` | 代理地址配置页 |
