// ==UserScript==
// @name         B站 · 只留入口
// @namespace    bili-intentional
// @version      1.0.0
// @description  硬拦截 B 站首页信息流；清掉搜索框热搜词、搜索下拉热搜榜、动态页右侧热搜排行。不限时长，不评价视频内容。
// @match        *://*.bilibili.com/*
// @match        *://bilibili.com/*
// @run-at       document-start
// @grant        none
// ==/UserScript==

(function () {
  'use strict';

  /* ── 开关 ─────────────────────────────────────────
   * BLOCK_DYNAMIC: 改成 true 则动态页 (t.bilibili.com) 也直接拦截
   * PLACEHOLDER:   搜索框占位文字，压掉 B 站轮播的热搜词
   * ──────────────────────────────────────────────── */
  const BLOCK_DYNAMIC = false;
  const PLACEHOLDER = '搜索';
  // 主站输入框是 .nav-search-input，直播站是 input.nav-search-content（同名 class 在主站是外层 div）
  const SEARCH_INPUTS = '.nav-search-input, .center-search__bar input, .m-search-search-bar input, input.nav-search-content';

  function isBlocked() {
    const host = location.hostname;
    const path = location.pathname;
    const isHome = (host === 'www.bilibili.com' || host === 'm.bilibili.com') &&
      (path === '/' || path === '/index.html');
    return isHome || (BLOCK_DYNAMIC && host === 't.bilibili.com');
  }

  if (isBlocked()) {
    blockFeed();
    return;
  }

  hideNoise();

  /* B 站是单页应用，站内跳转不会重新加载脚本，所以盯住地址变化；
   * 顺带持续把搜索框占位文字压回 PLACEHOLDER。 */
  let lastHref = location.href;
  setInterval(function () {
    if (location.href !== lastHref) {
      lastHref = location.href;
      if (isBlocked()) location.reload();
    }
    document.querySelectorAll(SEARCH_INPUTS).forEach(function (el) {
      if (el.placeholder !== PLACEHOLDER) el.placeholder = PLACEHOLDER;
    });
  }, 500);

  function blockFeed() {
    const root = document.documentElement;
    root.classList.add('bili-blocked');

    const style = document.createElement('style');
    style.textContent = `
      html.bili-blocked, html.bili-blocked body {
        background: #f4f4f5 !important;
        margin: 0 !important;
        height: 100% !important;
        overflow: hidden !important;
      }
      html.bili-blocked body > *:not(#bili-intentional) { display: none !important; }
      #bili-intentional {
        position: fixed;
        inset: 0;
        display: flex !important;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        gap: 20px;
        padding: 24px;
        box-sizing: border-box;
        font: 15px/1.6 -apple-system, "PingFang SC", "Helvetica Neue", sans-serif;
        color: #18181b;
        text-align: center;
      }
      #bili-intentional h1 { margin: 0; font-size: 20px; font-weight: 600; }
      #bili-intentional p { margin: 0; color: #71717a; font-size: 14px; }
      #bili-intentional form { display: flex; gap: 8px; width: min(420px, 100%); }
      #bili-intentional input {
        flex: 1; min-width: 0; padding: 10px 14px;
        border: 1px solid #d4d4d8; border-radius: 10px;
        background: #fff; color: inherit; font: inherit; outline: none;
      }
      #bili-intentional button {
        padding: 10px 18px; border: 0; border-radius: 10px;
        background: #18181b; color: #fff; font: inherit; cursor: pointer;
      }
      #bili-intentional nav { display: flex; flex-wrap: wrap; gap: 16px; justify-content: center; }
      #bili-intentional a { color: #52525b; text-decoration: none; }
      #bili-intentional a:hover { color: #18181b; text-decoration: underline; }
      @media (prefers-color-scheme: dark) {
        html.bili-blocked, html.bili-blocked body { background: #18181b !important; }
        #bili-intentional { color: #fafafa; }
        #bili-intentional p, #bili-intentional a { color: #a1a1aa; }
        #bili-intentional a:hover { color: #fafafa; }
        #bili-intentional input { background: #27272a; border-color: #3f3f46; }
        #bili-intentional button { background: #fafafa; color: #18181b; }
      }
    `;
    root.appendChild(style);

    const mount = function () {
      if (document.getElementById('bili-intentional')) return;
      const box = document.createElement('div');
      box.id = 'bili-intentional';
      box.innerHTML = `
        <h1>首页已关闭</h1>
        <p>这里只有推荐流。想看什么，直接搜。</p>
        <form action="https://search.bilibili.com/all" method="get">
          <input type="search" name="keyword" placeholder="${PLACEHOLDER}" autocomplete="off">
          <button type="submit">搜索</button>
        </form>
        <nav>
          <a href="https://t.bilibili.com/">动态</a>
          <a href="https://www.bilibili.com/watchlater/">稍后再看</a>
          <a href="https://www.bilibili.com/account/history">观看历史</a>
        </nav>
      `;
      document.body.appendChild(box);
    };

    if (document.body) {
      mount();
    } else {
      new MutationObserver(function (_, obs) {
        if (!document.body) return;
        obs.disconnect();
        mount();
      }).observe(root, { childList: true });
    }
  }

  function hideNoise() {
    const style = document.createElement('style');
    style.textContent = `
      .search-panel .trending,
      .search-pannel .trending,
      .bili-dyn-search-trendings,
      .m-search-hot,
      .v-card-hot-search { display: none !important; }
      /* 视频页右侧推荐（保留选集 .video-pod）；移动端是播放器下方的相关推荐 */
      .recommend-list-v1,
      .next-play,
      .right-bottom-banner,
      .m-video-related { display: none !important; }
      /* 播放结束面板只隐藏推荐列表，保留重播/稍后再看等按钮 */
      .bpx-player-ending-related { display: none !important; }
      /* 热搜隐藏后留下的空面板：没有搜索历史、也没有联想词时整个收掉 */
      .search-panel:not(:has(.histories)):not(:has(.suggestions)),
      .search-pannel:not(:has(.histories)):not(:has(.suggestions)) { display: none !important; }
    `;
    (document.head || document.documentElement).appendChild(style);

    // 视频播完不再自动跳到下一个推荐视频
    try { localStorage.setItem('recommend_auto_play', 'close'); } catch (e) {}
  }
})();
