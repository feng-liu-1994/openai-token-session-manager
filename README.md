# OpenAI Token & Session 增强型管理

![OpenAI Token & Session 管理器封面](./docs/images/cover.jpg)

一个运行在 ChatGPT 网页中的 Tampermonkey（油猴）用户脚本。它会在页面右上角添加毛玻璃风格的 Token 管理面板，帮助你在**自己的电脑和自己的 ChatGPT 账号**中查看、复制当前会话信息，并按需生成 CPA JSON 文件。

- [从 Greasy Fork 安装](https://greasyfork.org/scripts/592154)
- [从 GitHub 安装](https://raw.githubusercontent.com/feng-liu-1994/openai-token-session-manager/main/openai-token-session-manager.user.js)

> [!CAUTION]
> Access Token、Session JSON 和 CPA JSON 都属于高敏感登录凭据，作用类似密码。任何拿到这些内容的人，都可能在有效期内使用你的账号。请勿截图、分享、发送给陌生人，勿粘贴到聊天群、网盘、论坛、Issue，也绝对不要提交到 GitHub。

## 功能简介

- 一键读取当前已登录 ChatGPT 账号的 Access Token 和 Session JSON。
- 一键复制 Token、Session 或生成后的 CPA JSON。
- 从当前会话数据生成可下载的 CPA JSON 文件。
- 毛玻璃风格面板，可折叠成悬浮球。
- 悬浮球支持拖拽，位置保存在当前浏览器本地。
- 只在 `chatgpt.com` 和旧版 `chat.openai.com` 页面运行。
- 不包含广告、统计、跟踪代码或第三方上传接口。

## 使用前必须知道

1. 本脚本不是 OpenAI 官方产品，也没有得到 OpenAI 官方背书。
2. 只应处理你本人拥有或明确获准管理的账号，不要用于他人账号。
3. 脚本读取的数据只显示在当前页面，复制操作进入系统剪贴板，下载操作会把 CPA JSON 保存到你的电脑。
4. 生成文件中可能包含 `access_token`、`id_token`、`refresh_token`、邮箱和账号 ID。不要公开或分享这些文件。
5. 不建议在公共电脑、共享电脑、远程控制中的电脑上运行。
6. 若怀疑凭据已经泄露，请立即退出相关账号会话、修改密码，并检查账号安全设置。

## 安装方法（适合小白）

### 方法一：从 Greasy Fork 安装

1. 在浏览器中安装 Tampermonkey（篡改猴/油猴）扩展。
2. 打开本脚本的 [Greasy Fork 页面](https://greasyfork.org/scripts/592154)。
3. 点击绿色的“安装此脚本”。
4. 浏览器会跳到 Tampermonkey 安装确认页，再点击“安装”。
5. 打开或刷新 [ChatGPT](https://chatgpt.com/)，右上角出现“Token 管理器”即表示安装成功。

### 方法二：从 GitHub 安装

1. 先安装 Tampermonkey 扩展。
2. 点击 [安装脚本](https://raw.githubusercontent.com/feng-liu-1994/openai-token-session-manager/main/openai-token-session-manager.user.js)。
3. 在 Tampermonkey 确认页点击“安装”。
4. 打开或刷新 [ChatGPT](https://chatgpt.com/)。

> 如果点击安装链接后看到一整页代码而没有出现安装界面，请确认 Tampermonkey 已安装并启用，然后重新打开链接。

## 第一次使用

1. 先在 [ChatGPT](https://chatgpt.com/) 正常登录你自己的账号。
2. 打开任意 ChatGPT 页面，找到右上角的“Token 管理器”。
3. 点击“⚡ 获取 Token & Session”。
4. 获取成功后：
   - `Access Token` 区域显示当前访问令牌；
   - `Session JSON` 区域显示当前会话的完整 JSON；
   - 对应的“复制”按钮可把内容复制到剪贴板。
5. 如确实需要 CPA 文件，点击“🔑 一键生成 CPA 文件”，确认内容后再点击“💾 下载”。

![真实界面与三步操作示意](./docs/images/interface-demo.jpg)

> 上图由实际脚本界面渲染，但 Token、邮箱和账号 ID 均为无效的虚构示例，不包含任何真实账号数据。

## 界面按钮说明

| 按钮 | 作用 | 注意事项 |
| --- | --- | --- |
| ⚡ 获取 Token & Session | 从 ChatGPT 当前登录会话读取数据 | 必须先正常登录 ChatGPT |
| 复制 Token | 把 Access Token 复制到剪贴板 | 用完后建议用普通文字覆盖剪贴板 |
| 复制 Session | 把完整 Session JSON 复制到剪贴板 | Session 可能同时包含邮箱和令牌 |
| 🔑 一键生成 CPA 文件 | 把 Session 数据转换为 CPA JSON | 只在确实需要时生成 |
| 复制 CPA | 把 CPA JSON 复制到剪贴板 | CPA 内容属于高敏感凭据 |
| 💾 下载 | 下载“邮箱或账号-cpa.json”文件 | 妥善保管，用完后安全删除 |
| ✕ | 把面板折叠成悬浮球 | 点击悬浮球可重新展开 |

## CPA JSON 是什么

脚本会从当前 Session 中整理以下字段：

- `access_token`：访问令牌；
- `account_id`：ChatGPT 账号 ID；
- `email`：账号邮箱（接口返回时）；
- `expired`：根据 JWT 解析出的令牌到期时间；
- `id_token`、`refresh_token`：接口返回时写入；
- `last_refresh`：生成文件的时间；
- `type`：固定为 `codex`。

这些字段是给兼容的本地账号管理工具导入使用的。导入第三方工具前，请确认工具来源可信、代码可审计，并了解其会如何存储凭据。本项目不对第三方工具的安全性负责。

## 隐私与安全原理

这份脚本的网络读取只有：

```text
GET /api/auth/session
```

它是 ChatGPT 当前网站的同源接口。脚本没有配置 `GM_xmlhttpRequest`，没有把数据发送到作者服务器，也没有引入外部 JavaScript。悬浮球坐标通过 `localStorage` 保存在当前网站的本地浏览器数据中。

你可以在安装前直接阅读完整源码：[openai-token-session-manager.user.js](./openai-token-session-manager.user.js)。

## 常见问题

### 1. 点击获取后提示“请确保您已登录 ChatGPT”

- 确认当前页面是 `https://chatgpt.com/` 或 `https://chat.openai.com/`。
- 确认网页右上角能看到你自己的登录账号。
- 刷新页面后再试一次。
- 如果仍然失败，先在 Tampermonkey 管理面板确认脚本已启用。

### 2. 安装后看不到面板

- 刷新 ChatGPT 页面；
- 检查 Tampermonkey 图标，确认本脚本处于启用状态；
- 检查是否使用了脚本未匹配的镜像站或第三方站点；
- 临时禁用其他会修改 ChatGPT 页面布局的扩展，排查样式冲突。

### 3. CPA 区域提示 Session 数据无效

请先点击“⚡ 获取 Token & Session”。如果你手动粘贴 JSON，必须是合法 JSON，并包含 `accessToken` 或 `access_token` 字段。

### 4. 下载的文件在哪里

通常在浏览器默认的“下载”文件夹中，文件名类似：

```text
your-email@example.com-cpa.json
```

### 5. Token 能长期使用吗

不能保证。Token 和会话都有有效期，也可能因退出登录、修改密码、账号安全操作或服务端策略变化而失效。

### 6. 脚本会保存 Token 吗

脚本本身不会把 Token 或 Session 写入 `localStorage`。但点击复制后内容会进入系统剪贴板，点击下载后 CPA JSON 会保存到磁盘；这两处都需要你自行妥善处理。

## 更新脚本

- 从 Greasy Fork 安装：Tampermonkey 通常会自动检查更新，也可以在扩展管理页手动检查。
- 从 GitHub 安装：脚本元数据已配置 GitHub 原始文件更新地址。
- 更新前如有疑虑，可先比较新旧源码再确认安装。

## 卸载方法

1. 点击浏览器工具栏中的 Tampermonkey 图标。
2. 打开“管理面板”。
3. 找到“OpenAI Token & Session 增强型管理”。
4. 点击右侧删除按钮并确认。
5. 如需清除悬浮球坐标，可在 ChatGPT 站点设置中清理该站点的本地数据。

## 兼容性

- 浏览器：主要面向 Chrome、Edge 等 Chromium 浏览器。
- 用户脚本管理器：Tampermonkey。
- 目标网站：`chatgpt.com`、`chat.openai.com`。

由于 ChatGPT 网页接口和页面结构会变化，未来可能需要同步更新脚本。

## 反馈问题

请到 [GitHub Issues](https://github.com/feng-liu-1994/openai-token-session-manager/issues) 反馈。建议提供：

- 浏览器名称和版本；
- Tampermonkey 版本；
- 能复现问题的操作步骤；
- 已经隐藏敏感内容的报错截图。

**不要在 Issue 中粘贴 Access Token、Session JSON、CPA JSON、Cookie、邮箱或账号 ID。**

## 许可证

本项目使用 [MIT License](./LICENSE)。

## 免责声明

本项目仅用于管理本人或已获明确授权的账号会话。使用者应自行遵守 OpenAI、浏览器扩展平台及所在地适用的条款和法律。作者不对凭据泄露、账号限制、第三方工具风险或不当使用造成的损失负责。
