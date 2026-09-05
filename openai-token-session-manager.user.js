// ==UserScript==
// @name         OpenAI Token & Session 增强型管理
// @namespace    https://github.com/feng-liu-1994/openai-token-session-manager
// @version      6.1.1
// @description  在 ChatGPT 页面本地查看和复制当前账号的 Access Token、Session JSON，并按需生成 CPA JSON 文件；含毛玻璃面板与可拖拽悬浮球。
// @author       Yongmo & AI
// @license      MIT
// @homepageURL  https://github.com/feng-liu-1994/openai-token-session-manager
// @supportURL   https://github.com/feng-liu-1994/openai-token-session-manager/issues
// @updateURL    https://raw.githubusercontent.com/feng-liu-1994/openai-token-session-manager/main/openai-token-session-manager.user.js
// @downloadURL  https://raw.githubusercontent.com/feng-liu-1994/openai-token-session-manager/main/openai-token-session-manager.user.js
// @match        https://chat.openai.com/*
// @match        https://chatgpt.com/*
// @grant        GM_setClipboard
// ==/UserScript==

(function() {
    'use strict';

    // 1. 注入极致毛玻璃与悬浮球 CSS
    const style = document.createElement('style');
    style.textContent = `
        /* 主面板容器 */
        #otm-container {
            position: fixed;
            top: 24px;
            right: 24px;
            z-index: 10000;
            width: 340px;
            background: rgba(255, 255, 255, 0.5);
            backdrop-filter: blur(24px) saturate(180%);
            -webkit-backdrop-filter: blur(24px) saturate(180%);
            border: 1px solid rgba(255, 255, 255, 0.7);
            border-radius: 20px;
            box-shadow:
                0 24px 48px rgba(0, 0, 0, 0.08),
                inset 0 1px 2px rgba(255, 255, 255, 0.9);
            font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
            padding: 24px;
            display: flex;
            flex-direction: column;
            gap: 16px;
            transition: opacity 0.4s cubic-bezier(0.16, 1, 0.3, 1), transform 0.4s cubic-bezier(0.16, 1, 0.3, 1);
            transform-origin: top right;
        }

        #otm-container.hidden {
            opacity: 0;
            pointer-events: none;
            transform: scale(0.92) translateY(-15px);
        }

        /* 现代化高定悬浮球 */
        #otm-fab {
            position: fixed;
            z-index: 9999;
            width: 48px;
            height: 48px;
            border-radius: 50%;
            /* 渐变毛玻璃背景 */
            background: linear-gradient(135deg, rgba(255,255,255,0.9) 0%, rgba(255,255,255,0.5) 100%);
            backdrop-filter: blur(16px);
            -webkit-backdrop-filter: blur(16px);
            border: 1px solid rgba(255, 255, 255, 0.8);
            /* 多层高级阴影 */
            box-shadow:
                0 8px 24px rgba(0, 0, 0, 0.12),
                0 2px 6px rgba(0, 0, 0, 0.08),
                inset 0 2px 4px rgba(255, 255, 255, 1);
            cursor: grab;
            display: flex;
            align-items: center;
            justify-content: center;
            opacity: 0;
            pointer-events: none;
            transform: scale(0.5);
            /* 注意：不能在这里 transition top/left，否则拖拽会卡顿延迟 */
            transition: opacity 0.3s ease, transform 0.3s ease, box-shadow 0.3s ease, background 0.3s ease;
            user-select: none; /* 防止拖拽时选中文字 */
        }

        #otm-fab.visible {
            opacity: 1;
            pointer-events: auto;
            transform: scale(1);
        }

        #otm-fab.visible:hover {
            transform: scale(1.08);
            background: linear-gradient(135deg, rgba(255,255,255,1) 0%, rgba(255,255,255,0.7) 100%);
            box-shadow:
                0 12px 32px rgba(16, 185, 129, 0.2),
                0 4px 12px rgba(0, 0, 0, 0.1),
                inset 0 2px 4px rgba(255, 255, 255, 1);
        }

        #otm-fab:active {
            cursor: grabbing;
            transform: scale(0.95) !important;
        }

        /* SVG 图标样式 */
        #otm-fab svg {
            width: 22px;
            height: 22px;
            fill: #059669;
            filter: drop-shadow(0 2px 4px rgba(16, 185, 129, 0.3));
            transition: transform 0.3s ease;
        }
        #otm-fab:hover svg {
            transform: rotate(-15deg);
        }

        /* 面板内部排版 */
        .otm-header { display: flex; justify-content: space-between; align-items: center; }
        .otm-title { margin: 0; font-size: 17px; font-weight: 600; color: #111827; }

        .otm-close-btn {
            background: rgba(0,0,0,0.04);
            border: none;
            border-radius: 50%;
            width: 30px;
            height: 30px;
            display: flex;
            align-items: center;
            justify-content: center;
            color: #6b7280;
            cursor: pointer;
            font-size: 16px;
            transition: all 0.2s;
        }
        .otm-close-btn:hover { background: rgba(239, 68, 68, 0.12); color: #ef4444; }

        .otm-btn-primary {
            background: linear-gradient(135deg, #10b981 0%, #059669 100%);
            color: white;
            border: none;
            padding: 12px;
            border-radius: 12px;
            font-size: 14px;
            font-weight: 600;
            cursor: pointer;
            box-shadow: 0 6px 16px rgba(16, 185, 129, 0.25);
            transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
        }
        .otm-btn-primary:hover { transform: translateY(-2px); box-shadow: 0 8px 20px rgba(16, 185, 129, 0.35); }
        .otm-btn-primary:active { transform: translateY(0); }

        /* CPA 按钮（紫色，与主按钮区分） */
        .otm-btn-cpa {
            background: linear-gradient(135deg, #8b5cf6 0%, #7c3aed 100%);
            color: white;
            border: none;
            padding: 12px;
            border-radius: 12px;
            font-size: 14px;
            font-weight: 600;
            cursor: pointer;
            box-shadow: 0 6px 16px rgba(139, 92, 246, 0.25);
            transition: all 0.2s cubic-bezier(0.4, 0, 0.2, 1);
        }
        .otm-btn-cpa:hover { transform: translateY(-2px); box-shadow: 0 8px 20px rgba(139, 92, 246, 0.35); }
        .otm-btn-cpa:active { transform: translateY(0); }

        .otm-section { display: flex; flex-direction: column; gap: 8px; }
        .otm-label-group { display: flex; justify-content: space-between; align-items: center; }
        .otm-label { font-size: 12px; font-weight: 600; color: #374151; }

        .otm-btn-copy {
            background: rgba(255, 255, 255, 0.6);
            color: #374151;
            border: 1px solid rgba(0,0,0,0.06);
            padding: 4px 12px;
            border-radius: 8px;
            font-size: 12px;
            font-weight: 500;
            cursor: pointer;
            transition: all 0.2s;
        }
        .otm-btn-copy:hover { background: #fff; box-shadow: 0 2px 8px rgba(0,0,0,0.05); }

        /* 下载按钮（跟 copy 按钮同风格） */
        .otm-btn-download {
            background: rgba(255, 255, 255, 0.6);
            color: #374151;
            border: 1px solid rgba(0,0,0,0.06);
            padding: 4px 12px;
            border-radius: 8px;
            font-size: 12px;
            font-weight: 500;
            cursor: pointer;
            transition: all 0.2s;
        }
        .otm-btn-download:hover { background: #fff; box-shadow: 0 2px 8px rgba(0,0,0,0.05); }

        .otm-textarea {
            width: 100%;
            padding: 12px;
            border-radius: 12px;
            border: 1px solid rgba(0,0,0,0.08);
            background: rgba(255, 255, 255, 0.6);
            color: #1f2937;
            font-family: ui-monospace, SFMono-Regular, monospace;
            font-size: 12px;
            line-height: 1.5;
            resize: none;
            box-sizing: border-box;
            outline: none;
            transition: all 0.2s;
        }
        .otm-textarea:focus {
            background: rgba(255, 255, 255, 0.9);
            border-color: #10b981;
            box-shadow: 0 0 0 3px rgba(16, 185, 129, 0.15);
        }
        .otm-textarea::-webkit-scrollbar { width: 6px; }
        .otm-textarea::-webkit-scrollbar-thumb { background-color: rgba(0,0,0,0.15); border-radius: 4px; }

        .otm-hint {
            font-size: 11px;
            color: #6b7280;
            margin: -4px 0 0;
            line-height: 1.4;
        }
    `;
    document.head.appendChild(style);

    // 2. 构建 DOM 结构
    const panel = document.createElement('div');
    panel.id = 'otm-container';
    panel.innerHTML = `
        <div class="otm-header">
            <h3 class="otm-title">Token 管理器</h3>
            <button class="otm-close-btn" id="otm-close" title="收起面板">✕</button>
        </div>
        <button class="otm-btn-primary" id="otm-fetch">⚡ 获取 Token & Session</button>
        <button class="otm-btn-cpa" id="otm-btn-cpa">🔑 一键生成 CPA 文件</button>
        <div class="otm-section">
            <div class="otm-label-group">
                <span class="otm-label">Access Token</span>
                <button class="otm-btn-copy" id="otm-copy-token">复制</button>
            </div>
            <textarea class="otm-textarea" id="otm-input-token" rows="3" readonly placeholder="等待获取..."></textarea>
        </div>
        <div class="otm-section">
            <div class="otm-label-group">
                <span class="otm-label">Session JSON</span>
                <button class="otm-btn-copy" id="otm-copy-session">复制</button>
            </div>
            <textarea class="otm-textarea" id="otm-input-session" rows="4" placeholder="点击「获取」自动拉取，或手动粘贴 Session API 响应 JSON"></textarea>
        </div>
        <div class="otm-section" id="otm-cpa-section" style="display:none">
            <div class="otm-label-group">
                <span class="otm-label">CPA JSON（CC-Switch / Codex 导入用）</span>
                <div style="display:flex;gap:6px">
                    <button class="otm-btn-copy" id="otm-copy-cpa">复制</button>
                    <button class="otm-btn-download" id="otm-download-cpa">💾 下载</button>
                </div>
            </div>
            <textarea class="otm-textarea" id="otm-input-cpa" rows="5" readonly placeholder="先获取 Session，再点「🔑 一键生成 CPA」"></textarea>
            <p class="otm-hint">CPA 文件可导入 CC-Switch、Cockpit.Tools 等工具管理 ChatGPT 账号</p>
        </div>
    `;

    // 悬浮球 (使用精美的钥匙 SVG 图标)
    const fab = document.createElement('div');
    fab.id = 'otm-fab';
    fab.title = '展开 Token 管理器 (可拖拽)';
    fab.innerHTML = `
        <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">
            <path d="M12.65 10A5.99 5.99 0 0 0 7 6c-3.31 0-6 2.69-6 6s2.69 6 6 6a5.99 5.99 0 0 0 5.65-4H17v4h4v-4h2v-4H12.65zM7 14c-1.1 0-2-.9-2-2s.9-2 2-2 2 .9 2 2-.9 2-2 2z"/>
        </svg>
    `;

    document.body.appendChild(panel);
    document.body.appendChild(fab);

    // 3. 悬浮球拖拽逻辑 (核心)
    let isDragging = false;
    let hasMoved = false; // 区分点击和拖拽
    let startX, startY, initialX, initialY;

    // 恢复上次拖拽的位置
    const savedX = localStorage.getItem('otm_fab_x');
    const savedY = localStorage.getItem('otm_fab_y');
    if (savedX && savedY) {
        fab.style.left = savedX + 'px';
        fab.style.top = savedY + 'px';
        fab.style.right = 'auto'; // 取消默认的 right 锚点
    } else {
        // 默认位置
        fab.style.right = '24px';
        fab.style.top = '24px';
    }

    fab.addEventListener('mousedown', (e) => {
        isDragging = true;
        hasMoved = false;

        const rect = fab.getBoundingClientRect();
        // 将锚点统一转换为左上角，便于计算
        fab.style.right = 'auto';
        fab.style.bottom = 'auto';
        initialX = rect.left;
        initialY = rect.top;
        fab.style.left = initialX + 'px';
        fab.style.top = initialY + 'px';

        startX = e.clientX;
        startY = e.clientY;
    });

    document.addEventListener('mousemove', (e) => {
        if (!isDragging) return;

        const dx = e.clientX - startX;
        const dy = e.clientY - startY;

        // 设置一个阈值，移动超过 3px 才算拖拽，防止点击时轻微的手抖
        if (Math.abs(dx) > 3 || Math.abs(dy) > 3) {
            hasMoved = true;
        }

        if (hasMoved) {
            let newX = initialX + dx;
            let newY = initialY + dy;

            // 边缘吸附防超出边界
            const maxW = window.innerWidth - fab.offsetWidth;
            const maxH = window.innerHeight - fab.offsetHeight;
            newX = Math.max(0, Math.min(newX, maxW));
            newY = Math.max(0, Math.min(newY, maxH));

            fab.style.left = newX + 'px';
            fab.style.top = newY + 'px';
        }
    });

    document.addEventListener('mouseup', () => {
        if (!isDragging) return;
        isDragging = false;

        // 如果确实发生了拖拽，将新位置保存到本地存储
        if (hasMoved) {
            localStorage.setItem('otm_fab_x', parseFloat(fab.style.left));
            localStorage.setItem('otm_fab_y', parseFloat(fab.style.top));
        }
    });

    // 4. 面板交互逻辑
    const btnClose = panel.querySelector('#otm-close');
    const btnFetch = panel.querySelector('#otm-fetch');
    const btnCpa = panel.querySelector('#otm-btn-cpa');
    const btnCopyToken = panel.querySelector('#otm-copy-token');
    const btnCopySession = panel.querySelector('#otm-copy-session');
    const btnCopyCpa = panel.querySelector('#otm-copy-cpa');
    const btnDownloadCpa = panel.querySelector('#otm-download-cpa');
    const inputToken = panel.querySelector('#otm-input-token');
    const inputSession = panel.querySelector('#otm-input-session');
    const inputCpa = panel.querySelector('#otm-input-cpa');
    const cpaSection = panel.querySelector('#otm-cpa-section');

    // 折叠：主面板 -> 悬浮球
    btnClose.onclick = () => {
        panel.classList.add('hidden');
        fab.classList.add('visible');
    };

    // 展开：悬浮球 -> 主面板
    fab.onclick = (e) => {
        // 如果是拖拽动作触发的松开，则拦截点击事件，防止误开面板
        if (hasMoved) return;

        fab.classList.remove('visible');
        panel.classList.remove('hidden');

        // 动态调整面板展开的位置，跟随悬浮球当前所在方位
        const rect = fab.getBoundingClientRect();
        if (rect.left < window.innerWidth / 2) {
            panel.style.left = '24px';
            panel.style.right = 'auto';
            panel.style.transformOrigin = 'top left';
        } else {
            panel.style.right = '24px';
            panel.style.left = 'auto';
            panel.style.transformOrigin = 'top right';
        }
        panel.style.top = Math.min(rect.top, window.innerHeight - panel.offsetHeight - 24) + 'px';
    };

    // 复制功能
    const copyToClipboard = (textEle, btnEle) => {
        const val = textEle.value;
        if (!val || val.includes('等待获取') || val.includes('获取失败')) return;

        GM_setClipboard(val, 'text');

        const originalText = btnEle.textContent;
        btnEle.textContent = '已复制!';
        btnEle.style.background = '#d1fae5';
        btnEle.style.color = '#065f46';
        btnEle.style.borderColor = '#10b981';

        setTimeout(() => {
            btnEle.textContent = originalText;
            btnEle.style = '';
        }, 2000);
    };

    btnCopyToken.onclick = () => copyToClipboard(inputToken, btnCopyToken);
    btnCopySession.onclick = () => copyToClipboard(inputSession, btnCopySession);
    btnCopyCpa.onclick = () => copyToClipboard(inputCpa, btnCopyCpa);

    // Derived output belongs only to the currently displayed session.
    const clearCpa = () => {
        inputCpa.value = '';
        cpaSection.style.display = 'none';
    };
    inputSession.addEventListener('input', clearCpa);

    // 获取数据逻辑
    btnFetch.onclick = async () => {
        if (btnFetch.disabled) return;
        btnFetch.disabled = true;
        clearCpa();
        inputToken.value = '';
        inputSession.value = '';
        const controller = new AbortController();
        const timeout = setTimeout(() => controller.abort(), 15000);
        const originalText = btnFetch.textContent;
        btnFetch.innerHTML = '<i>⏳</i> 正在获取...';
        btnFetch.style.opacity = '0.8';
        btnFetch.style.pointerEvents = 'none';

        try {
            const response = await fetch('/api/auth/session', { signal: controller.signal, cache: 'no-store' });
            if (!response.ok) throw new Error(response.status);

            const data = await response.json();
            if (!data || typeof data !== 'object' || Array.isArray(data)) {
                throw new Error('Session response must be an object');
            }

            // 剔除无用的安全提示
            if (data.WARNING_BANNER) {
                delete data.WARNING_BANNER;
            }

            inputToken.value = data.accessToken || '未找到 Access Token';
            inputSession.value = JSON.stringify(data, null, 2);

        } catch (error) {
            console.error('Fetch Error:', error);
            inputToken.value = '获取失败，请确保您已登录 ChatGPT。';
            inputSession.value = '获取失败，请确保您已登录 ChatGPT。';
        } finally {
            clearTimeout(timeout);
            btnFetch.disabled = false;
            btnFetch.innerHTML = originalText;
            btnFetch.style.opacity = '1';
            btnFetch.style.pointerEvents = 'auto';
        }
    };

    // ─── CPA 生成（JWT 解码逻辑移植自 cpa_direct_import.py）────────────────────
    function decodeJWT(token) {
        if (!token || typeof token !== 'string' || !token.includes('.')) return {};
        try {
            let part = token.split('.')[1];
            part += '='.repeat((4 - part.length % 4) % 4);
            const bytes = Uint8Array.from(atob(part.replace(/-/g, '+').replace(/_/g, '/')), char => char.charCodeAt(0));
            return JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(bytes));
        } catch { return {}; }
    }

    function generateCPA(sessionData) {
        const accessToken = sessionData.accessToken || sessionData.access_token || '';
        if (!accessToken) return null;

        const idToken = sessionData.idToken || sessionData.id_token || '';
        const refreshToken = sessionData.refreshToken || sessionData.refresh_token || '';

        const accessP = decodeJWT(accessToken);
        const idP = decodeJWT(idToken);

        // email
        const profile = (accessP['https://api.openai.com/profile']) || {};
        const email = profile.email
            || idP.email
            || sessionData.user?.email
            || sessionData.email
            || sessionData._user_email
            || '';

        // account_id
        const authClaim = accessP['https://api.openai.com/auth'] || {};
        const idAuth = idP['https://api.openai.com/auth'] || {};
        const accountId = sessionData.user?.id
            || authClaim.chatgpt_account_id
            || idAuth.chatgpt_account_id
            || sessionData.account_id
            || sessionData._account_id
            || '';

        // 过期时间
        const exp = accessP.exp;
        const expired = exp
            ? new Date(exp * 1000).toISOString().replace(/\.[0-9]{3}Z$/, 'Z')
            : '';

        return {
            access_token: accessToken,
            account_id: accountId,
            disabled: false,
            email: email,
            expired: expired,
            id_token: idToken || accessToken,
            last_refresh: new Date().toISOString().replace(/\.[0-9]{3}Z$/, 'Z'),
            refresh_token: refreshToken,
            type: 'codex',
            websockets: false,
        };
    }

    function safeFilename(name) {
        return (name || 'unknown').replace(/[<>:"/\\|?*\x00-\x1f]/g, '_').replace(/[ .]+$/, '') || 'unknown';
    }

    btnCpa.onclick = () => {
        let sessionData;
        try {
            sessionData = JSON.parse(inputSession.value);
            if (sessionData.accessToken === undefined && sessionData.access_token === undefined) {
                throw new Error('JSON 中缺少 accessToken');
            }
        } catch (err) {
            inputCpa.value = '❌ Session 数据无效：' + err.message
                + '\n\n请先点击「⚡ 获取 Token & Session」获取有效数据。';
            cpaSection.style.display = '';
            return;
        }

        const cpa = generateCPA(sessionData);
        if (!cpa) {
            inputCpa.value = '❌ 缺少 accessToken，无法生成 CPA。';
            cpaSection.style.display = '';
            return;
        }

        inputCpa.value = JSON.stringify(cpa, null, 2);
        cpaSection.style.display = '';
    };

    btnDownloadCpa.onclick = () => {
        if (!inputCpa.value || inputCpa.value.startsWith('❌')) return;
        const cpa = JSON.parse(inputCpa.value);
        const email = cpa.email || cpa.account_id || 'unknown';
        const name = safeFilename(email) + '-cpa.json';
        const blob = new Blob([inputCpa.value], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = name;
        a.click();
        URL.revokeObjectURL(url);
    };
})();
