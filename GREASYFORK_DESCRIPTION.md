# OpenAI Token & Session 增强型管理

![OpenAI Token & Session 管理器封面](https://raw.githubusercontent.com/feng-liu-1994/openai-token-session-manager/main/docs/images/cover.jpg)

这是一个运行在 ChatGPT 网页中的 Tampermonkey（油猴）用户脚本。安装后，ChatGPT 页面右上角会出现毛玻璃风格的“Token 管理器”，可在本机查看、复制当前账号的 Access Token 和 Session JSON，并按需生成 CPA JSON 文件。

> **重要安全提醒：** Access Token、Session JSON 和 CPA JSON 都属于高敏感登录凭据，作用类似密码。任何拿到这些内容的人，都可能在有效期内使用你的账号。请勿截图、分享、发送给陌生人，勿粘贴到聊天群、网盘、论坛或 GitHub。

## 主要功能

- 一键读取当前已登录 ChatGPT 账号的 Access Token 和 Session JSON；
- 一键复制 Token、Session 或生成后的 CPA JSON；
- 从当前会话数据生成并下载 CPA JSON 文件；
- 毛玻璃风格面板，可折叠为可拖拽悬浮球；
- 悬浮球位置只保存在当前浏览器本地；
- 只在 `chatgpt.com` 和旧版 `chat.openai.com` 页面运行；
- 不包含广告、统计、跟踪代码或第三方上传接口。

## 安装后怎么用（小白步骤）

1. 先在 [ChatGPT](https://chatgpt.com/) 正常登录你自己的账号。
2. 安装本脚本后，刷新 ChatGPT 页面。
3. 找到右上角的“Token 管理器”。
4. 点击“⚡ 获取 Token & Session”。
5. 获取成功后：
   - `Access Token` 区域显示当前访问令牌；
   - `Session JSON` 区域显示当前会话的完整 JSON；
   - 点击对应“复制”按钮可复制内容。
6. 只有在确实需要 CPA 文件时，才点击“🔑 一键生成 CPA 文件”，确认后点击“💾 下载”。

![真实界面与三步操作示意](https://raw.githubusercontent.com/feng-liu-1994/openai-token-session-manager/main/docs/images/interface-demo.jpg)

> 上图由实际脚本界面渲染，但 Token、邮箱和账号 ID 均为无效的虚构示例，不包含任何真实账号数据。

## 按钮说明

| 按钮 | 作用 | 注意事项 |
| --- | --- | --- |
| ⚡ 获取 Token & Session | 从 ChatGPT 当前登录会话读取数据 | 必须先正常登录 ChatGPT |
| 复制 Token | 把 Access Token 复制到剪贴板 | 用完建议用普通文字覆盖剪贴板 |
| 复制 Session | 把完整 Session JSON 复制到剪贴板 | 可能包含邮箱和令牌 |
| 🔑 一键生成 CPA 文件 | 把 Session 数据转换为 CPA JSON | 只在确实需要时生成 |
| 复制 CPA | 把 CPA JSON 复制到剪贴板 | 内容属于高敏感凭据 |
| 💾 下载 | 下载 CPA JSON 文件 | 妥善保管，用完后安全删除 |
| ✕ | 把面板折叠成悬浮球 | 点击悬浮球可重新展开 |

## CPA JSON 包含什么

脚本会从当前 Session 中整理 `access_token`、`account_id`、`email`、`expired`、`id_token`、`refresh_token`、`last_refresh` 和 `type` 等字段。它们可供兼容的本地账号管理工具导入使用。

导入第三方工具前，请确认工具来源可信、代码可审计，并了解其如何存储凭据。本脚本不上传这些数据，也不对第三方工具的安全性负责。

## 隐私与安全原理

脚本只读取 ChatGPT 当前网站的同源接口：

```text
GET /api/auth/session
```

脚本没有配置 `GM_xmlhttpRequest`，没有向作者服务器发送数据，也没有加载外部 JavaScript。脚本本身不会把 Token 或 Session 写入 `localStorage`；只有悬浮球坐标会保存在浏览器本地。

请注意：点击复制后，敏感内容会进入系统剪贴板；点击下载后，CPA JSON 会保存到电脑磁盘。这两处都需要你自行妥善处理。

## 常见问题

### 获取失败怎么办？

- 确认当前页面是 `https://chatgpt.com/` 或 `https://chat.openai.com/`；
- 确认网页中已正常登录自己的账号；
- 刷新页面后再试；
- 在 Tampermonkey 管理面板确认脚本已启用。

### 安装后看不到面板怎么办？

- 刷新 ChatGPT 页面；
- 检查脚本是否启用；
- 确认当前不是第三方镜像站；
- 临时禁用其他会修改 ChatGPT 页面布局的扩展，排查样式冲突。

### Token 可以长期使用吗？

不能保证。Token 和会话都有有效期，也可能因退出登录、修改密码、账号安全操作或服务端策略变化而失效。

### 下载的文件在哪里？

通常在浏览器默认“下载”文件夹，文件名类似 `your-email@example.com-cpa.json`。

## 开源地址与反馈

- GitHub 源码与详细教程：[feng-liu-1994/openai-token-session-manager](https://github.com/feng-liu-1994/openai-token-session-manager)
- 问题反馈：[GitHub Issues](https://github.com/feng-liu-1994/openai-token-session-manager/issues)

反馈问题时请提供浏览器版本、Tampermonkey 版本和复现步骤。**不要粘贴 Access Token、Session JSON、CPA JSON、Cookie、邮箱或账号 ID。**

## 使用边界与免责声明

本项目不是 OpenAI 官方产品，仅用于管理本人或已获明确授权的账号会话。请勿用于他人账号，不建议在公共或共享电脑上运行。使用者应自行遵守 OpenAI、浏览器扩展平台及所在地适用的条款和法律。作者不对凭据泄露、账号限制、第三方工具风险或不当使用造成的损失负责。
