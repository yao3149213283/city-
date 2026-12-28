/* ==========================================================================
   nav.js —— 全站导航 / 页脚 / 搜索 / 移动端抽屉 动态注入
   用法：每个页面只写 <body data-page="home">，引入本文件即可。
   改导航文案、增删栏目，只改下面的 NAV 配置。
   ========================================================================== */
(function () {
  'use strict';

  /* ---------- 1. 导航配置（唯一数据源） ---------- */
  const NAV = [
    { key: 'home', label: '首页', href: 'index.html' },
    {
      key: 'palace', label: '盛京宫阙', href: 'palace.html',
      children: [
        { key: 'map', label: '沈阳地图', en: 'MAP', href: 'map.html' },
        { key: 'gallery', label: '宫阙合集', en: 'GALLERY', href: 'gallery.html' }
      ]
    },
    {
      key: 'industry', label: '工业记忆', href: 'industry.html',
      children: [
        { key: 'industry-root', label: '工业记忆', en: 'INDUSTRY', href: 'industry.html' },
        { key: 'museum', label: '工业博物馆', en: 'MUSEUM', href: 'industry.html#museum' },
        { key: 'cip1905', label: '1905 文创园', en: '1905', href: 'industry.html#cip1905' },
        { key: 'era', label: '长子年轮', en: 'TIMELINE', href: 'industry.html#timeline' }
      ]
    },
    {
      key: 'street', label: '街巷烟火', href: 'street.html',
      children: [
        { key: 'zhongjie', label: '中街', en: 'ZHONGJIE', href: 'street.html#zhongjie' },
        { key: 'xita', label: '西塔', en: 'XITA', href: 'street.html#xita' },
        { key: 'laobeishi', label: '老北市', en: 'LAOBEISHI', href: 'street.html#laobeishi' },
        { key: 'bath', label: '洗浴文化', en: 'BATHHOUSE', href: 'bath.html' }
      ]
    },
    { key: 'snow', label: '冰雪沈阳', href: 'snow.html' }
  ];

  /* 搜索索引：页面、板块、景点、味道都在这里登记 */
  const SEARCH_INDEX = [
    { cat: '首页', title: '盛京 · 沈阳', desc: '一朝发祥地 · 两代帝王都｜雪落故宫的视频首屏', url: 'index.html', keys: '盛京 沈阳 首页 视频 下雪 故宫 长子' },
    { cat: '首页', title: '共和国长子', desc: '国之重器，长子担当：一五重点工程与新中国工业第一', url: 'index.html#manifesto', keys: '共和国长子 威严 工业 国之重器 装备部 一五 156' },
    { cat: '首页', title: '长子年轮', desc: '1625 → 2003，六个年份看一座城的筋骨', url: 'index.html#era', keys: '年轮 时间轴 历史 1625 1636 1953 1955 1956 2003' },
    { cat: '首页', title: '盛京四门 · 卡片轮播', desc: '故宫、帅府、工业博物馆、中街夜、北陵雪', url: 'index.html#gate', keys: '轮播 卡片 coverflow 盛京四门 五张' },
    { cat: '页面', title: '盛京宫阙', desc: '一宫两陵，关外一朝：大政殿、凤凰楼、文溯阁', url: 'palace.html', keys: '故宫 宫阙 一宫两陵 世界文化遗产 大政殿 凤凰楼 文溯阁' },
    { cat: '页面', title: '工业记忆', desc: '铁水冷了，厂房还热：铁西、工业博物馆、1905 文创园', url: 'industry.html', keys: '工业 铁西 东方鲁尔 博物馆 1905 长子 厂房' },
    { cat: '页面', title: '街巷烟火', desc: '中街、西塔、老北市，三条街吃到天亮', url: 'street.html', keys: '街巷 中街 西塔 老北市 小吃 美食 夜' },
    { cat: '页面', title: '洗浴文化', desc: '雪在外面落，热汽在里面升：泡池、搓澡、汗蒸与澡堂社交', url: 'bath.html', keys: '洗浴 洗澡 澡堂 洗大澡 泡澡 搓澡 汤泉 汗蒸 温泉 休闲' },
    { cat: '页面', title: '冰雪沈阳', desc: '北陵雪景、浑河雾凇、东陵一百零八磴', url: 'snow.html', keys: '冰雪 雪景 北陵 昭陵 浑河 雾凇 东陵 福陵 冬天' },
    { cat: '页面', title: '沈阳地图', desc: '十一处金色热点，点开滑出图与故事', url: 'map.html', keys: '地图 热点 轮廓 位置 导览' },
    { cat: '页面', title: '宫阙合集', desc: '六张底片：故宫、北陵、东陵、帅府、辽博、工业博物馆', url: 'gallery.html', keys: '合集 图集 六宫格 影像 灯箱 故宫 北陵 东陵 帅府 辽博' },
    { cat: '页面', title: '登录 · 盛京通关文牒', desc: '本地演示登录，不联网、不上传', url: 'login.html', keys: '登录 注册 账号 文牒 通行证' },

    { cat: '宫阙', title: '大政殿', desc: '八角重檐攒尖顶，殿前左右列十王亭；1636 年皇太极在此改国号为大清', url: 'palace.html#dazhengdian', keys: '大政殿 八角重檐 十王亭 皇太极 1636 大清 沈阳故宫' },
    { cat: '宫阙', title: '凤凰楼', desc: '建在四米高台上的三层楼阁，“凤楼晓日”为盛京八景之一', url: 'palace.html#fenghuanglou', keys: '凤凰楼 台上五宫 盛京八景 凤楼晓日 最高' },
    { cat: '宫阙', title: '文溯阁', desc: '黑琉璃瓦配绿剪边，仿宁波天一阁，曾藏《四库全书》', url: 'palace.html#wensuge', keys: '文溯阁 四库全书 天一阁 黑瓦绿剪边 藏书' },

    { cat: '工业', title: '铁西', desc: '曾被叫作“东方鲁尔”，天车横跨几十米，齿轮比人高', url: 'industry.html#tiexi', keys: '铁西 东方鲁尔 厂房 工人 装备制造' },
    { cat: '工业', title: '中国工业博物馆', desc: '原沈阳铸造厂改建，保留整条铸造生产线与各年代机床', url: 'industry.html#museum', keys: '中国工业博物馆 铸造馆 机床馆 铸造厂 天车' },
    { cat: '工业', title: '1905 文创园', desc: '老厂房改造，钢架与红砖都在，里面开书店、办市集、放演出', url: 'industry.html#cip1905', keys: '1905 文创园 厂房改造 市集 演出 红砖' },
    { cat: '工业', title: '工业年轮', desc: '1953 一五落子、1955 第一台车床、1956 歼-5 首飞……', url: 'industry.html#timeline', keys: '年轮 1953 1955 1956 1986 2003 2014 车床 歼-5 东北振兴' },

    { cat: '街巷', title: '中街', desc: '1625 年形成的商业街，青石板被踩得发亮', url: 'street.html#zhongjie', keys: '中街 商业街 青石板 老字号 夜景 1625' },
    { cat: '街巷', title: '西塔', desc: '朝鲜族聚居老街区：冷面、炭火烤肉、汤饭', url: 'street.html#xita', keys: '西塔 朝鲜族 冷面 烤肉 汤饭 辣白菜' },
    { cat: '街巷', title: '老北市', desc: '皇寺钟声、庙会小吃、成串的红灯笼', url: 'street.html#laobeishi', keys: '老北市 皇寺 庙会 红灯笼 小吃 夜市' },
    { cat: '街巷', title: '洗大澡四步流程', desc: '泡开、搓透、蒸暖、躺平：一场完整洗大澡的仪式感', url: 'bath.html#ritual', keys: '洗大澡 流程 泡澡 搓澡 汗蒸 休息大厅 仪式' },
    { cat: '街巷', title: '搓澡门道与沟通小抄', desc: '两面还是五面、澡巾还是毛巾，一键生成搓澡沟通话术', url: 'bath.html#rub', keys: '搓澡 几面 文搓 武搓 澡巾 毛巾 三轻三重 小抄 话术' },
    { cat: '街巷', title: '第一次洗浴礼仪清单', desc: '先冲后泡、毛巾不入池、手牌保管、湿区不拍人', url: 'bath.html#etiquette', keys: '洗浴礼仪 澡堂规矩 手牌 更衣室 隐私 新手 注意事项' },
    { cat: '味道', title: '沈阳味道', desc: '老边饺子、马家烧麦、李连贵熏肉大饼、鸡架、中街大果……', url: 'street.html#food', keys: '美食 小吃 老边饺子 马家烧麦 李连贵 鸡架 冷面 烤肉 抻面 吊炉饼 中街大果 味道' },

    { cat: '冰雪', title: '北陵 · 昭陵', desc: '神道石象生披雪，古松成阵，皇太极长眠于此', url: 'snow.html#beiling', keys: '北陵 昭陵 石象生 古松 雪景 皇太极 世界文化遗产' },
    { cat: '冰雪', title: '浑河', desc: '河面结冰、水汽凝霜，岸边柳枝挂满雾凇', url: 'snow.html#hunhe', keys: '浑河 雾凇 平流雾 冬天 母亲河 日出' },
    { cat: '冰雪', title: '东陵 · 福陵', desc: '一百零八磴石阶直上隆恩门，两侧松林密不透光', url: 'snow.html#dongling', keys: '东陵 福陵 一百零八磴 努尔哈赤 松林 雪' },
    { cat: '冰雪', title: '冬日清单', desc: '在沈阳过一天冬天：看雪、等雾凇、咬一口中街大果', url: 'snow.html#wish', keys: '清单 打卡 冬天 玩法 中街大果 羊汤' },

    { cat: '地图', title: '故宫', desc: '沈河区 · 世界文化遗产｜八角重檐，十王亭分列左右', url: 'map.html#gugong', keys: '故宫 大政殿 沈河区 故宫博物院' },
    { cat: '地图', title: '北陵', desc: '皇姑区 · 世界文化遗产｜皇太极的陵寝，石象生披雪而立', url: 'map.html#beiling', keys: '北陵 昭陵 皇姑区 陵寝' },
    { cat: '地图', title: '东陵', desc: '浑南区 · 世界文化遗产｜一百零八磴石阶直上隆恩门', url: 'map.html#dongling', keys: '东陵 福陵 浑南区 努尔哈赤' },
    { cat: '地图', title: '张氏帅府', desc: '沈河区 · 近代建筑｜青砖院落挨着罗马柱的大青楼', url: 'map.html#shuaifu', keys: '帅府 张氏帅府 大青楼 张学良 民国' },
    { cat: '地图', title: '辽宁省博物馆', desc: '浑南区 · 博物馆｜方正如印，书画藏品是镇馆之底', url: 'map.html#liaobo', keys: '辽博 辽宁省博物馆 书画 浑南' },
    { cat: '地图', title: '中国工业博物馆', desc: '铁西区 · 工业遗产｜原沈阳铸造厂改建，天车与齿轮都在原位', url: 'map.html#indmuseum', keys: '工业博物馆 铁西 铸造 工业遗产' },
    { cat: '地图', title: '1905 文创园', desc: '铁西区 · 工业遗产｜老厂房里的书店、市集与演出', url: 'map.html#cip1905', keys: '1905 文创园 铁西 市集' },
    { cat: '地图', title: '棋盘山', desc: '浑南区 · 山水｜雪后的松林与湖面，是沈阳人冬天的后花园', url: 'map.html#qipanshan', keys: '棋盘山 滑雪 雪景 松林 湖 东北' },
    { cat: '地图', title: '彩电塔', desc: '和平区 · 地标｜辽宁广播电视塔，老沈阳人叫它“彩电塔”', url: 'map.html#caidian', keys: '彩电塔 辽宁广播电视塔 地标 夜景 和平区' },
    { cat: '地图', title: '中街', desc: '沈河区 · 商业街｜1625 年形成的老商业街，一直热闹到今天', url: 'map.html#zhongjie', keys: '中街 商业街 沈河区' },
    { cat: '地图', title: '浑河', desc: '城市水系 · 母亲河｜冬天结冰凝霜，雾凇挂满岸边柳枝', url: 'map.html#hunhe', keys: '浑河 雾凇 母亲河 水系' }
  ];

  const HOT_WORDS = ['故宫雪景', '洗浴', '共和国长子', '中街', '北陵', '鸡架', '1905', '雾凇', '大政殿'];

  const ICON = {
    search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><circle cx="11" cy="11" r="6.5"/><path d="M16 16l4.5 4.5"/></svg>',
    snow: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"><path d="M12 2.5v19M3.8 7.2l16.4 9.6M20.2 7.2L3.8 16.8"/><path d="M12 6.2L9.9 4.1M12 6.2l2.1-2.1M12 17.8l-2.1 2.1M12 17.8l2.1 2.1M6.6 9.3l-2.9-.3M6.6 9.3l.3-2.9M17.4 14.7l2.9.3M17.4 14.7l-.3 2.9M6.6 14.7l-2.9.3M6.6 14.7l.3 2.9M17.4 9.3l2.9-.3M17.4 9.3l-.3-2.9"/></svg>',
    user: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"><circle cx="12" cy="8" r="3.6"/><path d="M4.8 20c.8-3.6 3.6-5.6 7.2-5.6s6.4 2 7.2 5.6"/></svg>',
    up: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M12 19V5M6 11l6-6 6 6"/></svg>'
  };

  /* ---------- 2. 工具 ---------- */
  const $ = (sel, ctx) => (ctx || document).querySelector(sel);
  const $$ = (sel, ctx) => Array.from((ctx || document).querySelectorAll(sel));
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const page = (document.body && document.body.dataset.page) || '';
  const root = (document.body && document.body.dataset.root) || '';

  function getUser() {
    try { return JSON.parse(localStorage.getItem('sj_user') || 'null'); } catch (e) { return null; }
  }
  function setUser(user) {
    try { localStorage.setItem('sj_user', JSON.stringify(user)); } catch (e) { /* 忽略隐私模式写入失败 */ }
  }
  function clearUser() {
    try { localStorage.removeItem('sj_user'); } catch (e) { /* ignore */ }
  }

  function toast(msg) {
    let el = $('.toast');
    if (!el) {
      el = document.createElement('div');
      el.className = 'toast';
      el.setAttribute('role', 'status');
      document.body.appendChild(el);
    }
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(el._t);
    el._t = setTimeout(() => el.classList.remove('show'), 2400);
  }

  /* 顶部滚动进度 + 导航滚动态 + 回到顶部：由 ui.js 统一处理滚动事件，这里只注入 DOM */
  const progress = '<div class="scroll-progress" id="scrollProgress" aria-hidden="true"></div>';

  /* ---------- 3. 注入顶部导航 ---------- */
  function isActive(key) {
    if (key === page) return true;
    if (key === 'palace' && (page === 'map' || page === 'gallery')) return true;
    if (key === 'street' && page === 'bath') return true;
    return false;
  }

  function buildDesktopLinks() {
    return NAV.map((item) => {
      const active = isActive(item.key);
      if (!item.children) {
        return `<div class="nav-item"><a class="nav-link${active ? ' is-active' : ''}" href="${root}${item.href}"${active ? ' aria-current="page"' : ''}>${item.label}</a></div>`;
      }
      const subActive = item.children.some((c) => c.key === page);
      const drop = item.children.map((c) =>
        `<a href="${root}${c.href}" class="${c.key === page ? 'is-active' : ''}">${c.label}<small>${c.en}</small></a>`
      ).join('');
      return `<div class="nav-item">
        <a class="nav-link${active ? ' is-active' : ''}" href="${root}${item.href}" aria-haspopup="true" aria-expanded="false"${active ? ' aria-current="page"' : ''}>${item.label}<span class="caret" aria-hidden="true"></span></a>
        <div class="drop" role="menu">${drop}</div>
      </div>`;
    }).join('');
  }

  function buildMobileLinks() {
    return NAV.map((item) => {
      const active = isActive(item.key) || (item.children && item.children.some((c) => c.key === page));
      if (!item.children) {
        return `<a href="${root}${item.href}" class="${active ? 'is-active' : ''}">${item.label}<small>${item.key.toUpperCase()}</small></a>`;
      }
      const sub = item.children.map((c) =>
        `<a href="${root}${c.href}" class="${c.key === page ? 'is-active' : ''}">${c.label}<small>${c.en}</small></a>`
      ).join('');
      return `<div class="mm-group${item.key === 'palace' || item.key === 'industry' ? '' : ''}">
        <button type="button" aria-expanded="false">${item.label}<span class="caret" aria-hidden="true"></span></button>
        <div class="mm-sub"><div>
          <a href="${root}${item.href}" class="${page === item.key ? 'is-active' : ''}">${item.label} · 总览</a>${sub}
        </div></div>
      </div>`;
    }).join('');
  }

  function injectNav() {
    const header = `
    <a class="skip-link" href="#main">跳到主要内容</a>
    ${progress}
    <header class="site-nav" id="siteNav">
      <div class="nav-inner">
        <a class="brand" href="${root}index.html" aria-label="盛京 · 沈阳 首页">
          <span class="brand-seal" aria-hidden="true">盛</span>
          <span class="brand-text"><b>盛京 · 沈阳</b><small>SHENGJING · SHENYANG</small></span>
        </a>
        <nav class="nav-links" aria-label="主导航">${buildDesktopLinks()}</nav>
        <div class="nav-tools">
          <button class="icon-btn" id="snowToggle" type="button" aria-label="开启或关闭落雪特效" title="落雪开 / 关">${ICON.snow}</button>
          <button class="icon-btn" id="searchOpen" type="button" aria-label="搜索全站" title="搜索（按 /）">${ICON.search}</button>
          <a class="nav-login" id="navLogin" href="${root}login.html">${ICON.user}<span>登录</span></a>
          <button class="nav-burger" id="navBurger" type="button" aria-label="打开菜单" aria-expanded="false"><span></span><span></span><span></span></button>
        </div>
      </div>
    </header>

    <div class="mobile-menu" id="mobileMenu" aria-hidden="true">
      <div class="mm-head">
        <a class="brand" href="${root}index.html"><span class="brand-seal" aria-hidden="true">盛</span><span class="brand-text"><b>盛京 · 沈阳</b><small>SHENGJING · SHENYANG</small></span></a>
        <button class="mm-close" id="mmClose" type="button" aria-label="关闭菜单">×</button>
      </div>
      <nav class="mm-links" aria-label="移动端导航">${buildMobileLinks()}</nav>
      <div class="mm-foot">
        <a class="btn btn-gold" id="mmLogin" href="${root}login.html">${ICON.user}<span>登录</span></a>
        <a class="btn btn-ghost" href="${root}map.html">打开地图</a>
      </div>
    </div>`;
    document.body.insertAdjacentHTML('afterbegin', header);
  }

  /* ---------- 4. 注入搜索浮层 ---------- */
  function injectSearch() {
    const hot = HOT_WORDS.map((w) => `<button type="button" data-hot="${esc(w)}">${esc(w)}</button>`).join('');
    const html = `
    <div class="search-mask" id="searchMask" role="dialog" aria-modal="true" aria-label="站内搜索" aria-hidden="true">
      <div class="search-box">
        <div class="search-bar">
          ${ICON.search}
          <input id="searchInput" type="search" placeholder="搜索地点、板块或味道，如「北陵」「鸡架」" autocomplete="off" spellcheck="false" aria-label="搜索关键词">
          <button class="search-close" id="searchClose" type="button">ESC 关闭</button>
        </div>
        <div class="search-meta"><span id="searchCount">输入关键词，检索全站 ${SEARCH_INDEX.length} 个条目</span><span>↑↓ 选择 · Enter 打开</span></div>
        <div class="search-hot" id="searchHot">${hot}</div>
        <div class="search-results" id="searchResults"></div>
      </div>
    </div>`;
    document.body.insertAdjacentHTML('beforeend', html);
  }

  function initSearch() {
    const mask = $('#searchMask');
    const input = $('#searchInput');
    const results = $('#searchResults');
    const count = $('#searchCount');
    const openers = $$('#searchOpen');
    let focusIndex = -1;
    let current = [];

    function render(list, keyword) {
      current = list;
      focusIndex = list.length ? 0 : -1;
      if (!keyword) {
        count.textContent = `输入关键词，检索全站 ${SEARCH_INDEX.length} 个条目`;
        results.innerHTML = '';
        return;
      }
      count.textContent = list.length ? `找到 ${list.length} 条与「${keyword}」相关的内容` : `没有找到与「${keyword}」相关的内容`;
      if (!list.length) {
        results.innerHTML = `<div class="sr-empty">换个词试试：故宫、长子、中街、北陵、鸡架、雾凇……</div>`;
        return;
      }
      results.innerHTML = list.map((r, i) => `
        <a class="sr-item${i === 0 ? ' is-focus' : ''}" href="${root}${r.url}" data-i="${i}">
          <span class="sr-cat">${esc(r.cat)}</span>
          <span class="sr-main"><b>${esc(r.title)}</b><span>${esc(r.desc)}</span></span>
          <em>→</em>
        </a>`).join('');
    }

    function search(q) {
      const kw = q.trim().toLowerCase();
      if (!kw) { render([], ''); return; }
      const scored = [];
      SEARCH_INDEX.forEach((r) => {
        const title = r.title.toLowerCase();
        const keys = r.keys.toLowerCase();
        const desc = r.desc.toLowerCase();
        let score = 0;
        if (title === kw) score = 100;
        else if (title.includes(kw)) score = 80;
        if (keys.includes(kw)) score = Math.max(score, 60);
        if (desc.includes(kw)) score = Math.max(score, 40);
        // 多词（空格分隔）全部命中则加分
        const parts = kw.split(/\s+/).filter(Boolean);
        if (parts.length > 1 && parts.every((p) => (title + keys + desc).includes(p))) score += 20;
        if (score > 0) scored.push({ r, score });
      });
      scored.sort((a, b) => b.score - a.score);
      render(scored.map((s) => s.r), q.trim());
    }

    function setFocus(i) {
      const items = $$('.sr-item', results);
      if (!items.length) return;
      focusIndex = (i + items.length) % items.length;
      items.forEach((el, idx) => el.classList.toggle('is-focus', idx === focusIndex));
      items[focusIndex].scrollIntoView({ block: 'nearest' });
    }

    function open() {
      mask.classList.add('open');
      mask.setAttribute('aria-hidden', 'false');
      document.body.classList.add('menu-open');
      setTimeout(() => input.focus(), 80);
    }
    function close() {
      mask.classList.remove('open');
      mask.setAttribute('aria-hidden', 'true');
      if (!$('#mobileMenu').classList.contains('open')) document.body.classList.remove('menu-open');
    }

    openers.forEach((b) => b.addEventListener('click', open));
    $('#searchClose').addEventListener('click', close);
    mask.addEventListener('click', (e) => { if (e.target === mask) close(); });
    input.addEventListener('input', () => search(input.value));
    $('#searchHot').addEventListener('click', (e) => {
      const b = e.target.closest('[data-hot]');
      if (!b) return;
      input.value = b.dataset.hot;
      search(input.value);
      input.focus();
    });
    input.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowDown') { e.preventDefault(); setFocus(focusIndex + 1); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); setFocus(focusIndex - 1); }
      else if (e.key === 'Enter') {
        e.preventDefault();
        const items = $$('.sr-item', results);
        if (items[focusIndex]) { location.href = items[focusIndex].href; close(); }
      } else if (e.key === 'Escape') { close(); }
    });
    results.addEventListener('keydown', (e) => { if (e.key === 'Escape') close(); });

    // 快捷键：/ 或 Ctrl/⌘ + K 打开搜索
    document.addEventListener('keydown', (e) => {
      const typing = /INPUT|TEXTAREA|SELECT/.test((e.target && e.target.tagName) || '');
      if ((e.key === '/' && !typing && !mask.classList.contains('open')) || ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k')) {
        e.preventDefault();
        open();
      }
      if (e.key === 'Escape' && mask.classList.contains('open')) close();
    });

    window.__sjSearch = { open, close };
  }

  /* ---------- 5. 注入页脚与回到顶部 ---------- */
  function injectFooter() {
    if (document.body.dataset.footer === 'false') return;
    const year = new Date().getFullYear();
    const html = `
    <footer class="site-footer">
      <span class="foot-mark" aria-hidden="true">SHENGJING</span>
      <div class="container">
        <div class="foot-grid">
          <div>
            <div class="foot-brand">
              <span class="brand-seal" aria-hidden="true">盛</span>
              <div><b>盛京 · 沈阳</b><small>SHENGJING · SHENYANG</small></div>
            </div>
            <p class="foot-slogan">一朝发祥地，两代帝王都。</p>
            <p class="foot-note">一宫两陵，百年工业，半城烟火。<br>浑河之北，故宫之南，一座把宫殿与高炉装进同一条街的城市。</p>
          </div>
          <div class="foot-col">
            <h4>导览</h4>
            <a href="${root}index.html">首页</a>
            <a href="${root}palace.html">盛京宫阙</a>
            <a href="${root}industry.html">工业记忆</a>
            <a href="${root}street.html">街巷烟火</a>
            <a href="${root}snow.html">冰雪沈阳</a>
          </div>
          <div class="foot-col">
            <h4>更多</h4>
            <a href="${root}map.html">沈阳地图</a>
            <a href="${root}gallery.html">宫阙合集</a>
            <a href="${root}bath.html">洗浴文化</a>
            <a href="${root}login.html">登录</a>
            <a href="${root}index.html#gate">盛京四门</a>
          </div>
          <div class="foot-col">
            <h4>关于本站</h4>
            <p>高校课程作业 · 原生 HTML / CSS / JavaScript 实现，零框架、零依赖，可离线直接打开。</p>
            <p>图片与视频素材来源于公开网络，仅作课程学习与交流使用，版权归原作者所有。</p>
          </div>
        </div>
        <div class="foot-bottom">
          <span>© ${year} 盛京 · 沈阳　|　原生多页静态站</span>
          <span class="clock">沈阳时间　<b data-clock>--:--:--</b></span>
          <span>向下扎根，向上生长</span>
        </div>
      </div>
    </footer>
    <button class="to-top" id="toTop" type="button" aria-label="回到顶部" title="回到顶部">${ICON.up}</button>`;
    document.body.insertAdjacentHTML('beforeend', html);
  }

  /* ---------- 6. 登录态、雪开关、移动端抽屉 ---------- */
  function initTools() {
    // 登录态
    const user = getUser();
    const navLogin = $('#navLogin');
    const mmLogin = $('#mmLogin');
    if (user && user.name) {
      const short = user.name.length > 6 ? user.name.slice(0, 6) + '…' : user.name;
      navLogin.innerHTML = `${ICON.user}<span>${esc(short)}</span>`;
      navLogin.title = '已登录，点击查看通行文牒';
      mmLogin.innerHTML = `<span>盛京客 · ${esc(short)}</span>`;
    }
    if (page === 'login') {
      navLogin.classList.add('is-active');
      mmLogin.classList.add('is-active');
    }

    // 落雪开关（snow.js 负责真正开关，这里只做 UI 同步）
    const snowBtn = $('#snowToggle');
    let saved = 'on';
    try { saved = localStorage.getItem('sj_snow') || 'on'; } catch (e) { /* 隐私模式兜底 */ }
    const syncSnow = (on) => {
      snowBtn.classList.toggle('is-off', !on);
      snowBtn.setAttribute('aria-pressed', String(on));
      snowBtn.title = on ? '落雪：开（点击关闭）' : '落雪：关（点击开启）';
    };
    syncSnow(saved !== 'off');
    snowBtn.addEventListener('click', () => {
      if (window.SJ && typeof window.SJ.toggleSnow === 'function') {
        const on = window.SJ.toggleSnow();
        syncSnow(on);
      } else {
        // snow.js 尚未就绪时兜底
        const on = localStorage.getItem('sj_snow') === 'off';
        localStorage.setItem('sj_snow', on ? 'on' : 'off');
        syncSnow(on);
      }
    });
    window.__syncSnow = syncSnow;

    // 移动端抽屉
    const drawer = $('#mobileMenu');
    const burger = $('#navBurger');
    function openMenu() {
      drawer.classList.add('open');
      drawer.setAttribute('aria-hidden', 'false');
      burger.setAttribute('aria-expanded', 'true');
      document.body.classList.add('menu-open');
    }
    function closeMenu() {
      drawer.classList.remove('open');
      drawer.setAttribute('aria-hidden', 'true');
      burger.setAttribute('aria-expanded', 'false');
      if (!$('#searchMask').classList.contains('open')) document.body.classList.remove('menu-open');
    }
    burger.addEventListener('click', openMenu);
    $('#mmClose').addEventListener('click', closeMenu);
    drawer.addEventListener('click', (e) => {
      const btn = e.target.closest('.mm-group > button');
      if (btn) {
        const group = btn.parentElement;
        const willOpen = !group.classList.contains('open');
        group.classList.toggle('open', willOpen);
        btn.setAttribute('aria-expanded', String(willOpen));
      }
      if (e.target.closest('a')) closeMenu();
    });
    window.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeMenu(); });

    // 桌面端：点击带下拉的导航项时，若是触屏设备则切换 .open；纯鼠标交给 CSS :hover
    $$('.nav-item .nav-link[aria-haspopup]').forEach((link) => {
      link.addEventListener('click', (e) => {
        const item = link.parentElement;
        const isTouch = window.matchMedia('(hover: none)').matches;
        if (isTouch && !item.classList.contains('open')) {
          e.preventDefault();
          $$('.nav-item.open').forEach((n) => n !== item && n.classList.remove('open'));
          item.classList.add('open');
          link.setAttribute('aria-expanded', 'true');
        }
      });
    });
    document.addEventListener('click', (e) => {
      if (!e.target.closest('.nav-item')) $$('.nav-item.open').forEach((n) => n.classList.remove('open'));
    });
  }

  /* ---------- 7. 启动 ---------- */
  injectNav();
  injectSearch();
  injectFooter();
  initSearch();
  initTools();

  // 暴露少量公共方法，供 login.js / ui.js 调用
  window.SJ = Object.assign(window.SJ || {}, { toast, getUser, setUser, clearUser, SEARCH_INDEX });
})();
