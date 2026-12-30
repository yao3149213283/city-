/* ==========================================================================
   ui.js —— 全站交互增强
   1) 首屏标题逐字入场   2) 滚动进场 [data-reveal]   3) 视差
   4) 数字滚动           5) 首页视频控制            6) 年轮进度线
   7) 跑马灯无缝克隆     8) 四门导览鼠标跟随预览    9) 北京时间（东八区）
   10) 滚动进度条 / 回到顶部 / 导航滚动态
   ========================================================================== */
(function () {
  'use strict';

  const $ = (s, c) => (c || document).querySelector(s);
  const $$ = (s, c) => Array.from((c || document).querySelectorAll(s));
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const canHover = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  /* ---------- 1. 首屏标题逐字拆分（配合 CSS .hero-title .ch 动画） ---------- */
  function splitTitles() {
    $$('.hero-title[data-split]').forEach((el) => {
      const frag = document.createDocumentFragment();
      let idx = 0;
      Array.from(el.childNodes).forEach((node) => {
        if (node.nodeType === 3) {
          Array.from(node.textContent).forEach((ch) => {
            if (!ch.trim()) { frag.appendChild(document.createTextNode(ch)); return; }
            const span = document.createElement('span');
            span.className = 'ch';
            span.style.setProperty('--i', idx++);
            span.textContent = ch;
            frag.appendChild(span);
          });
        } else if (node.nodeType === 1) {
          const span = document.createElement('span');
          span.className = 'ch ' + (node.className || '');
          span.style.setProperty('--i', idx++);
          span.innerHTML = node.innerHTML;
          frag.appendChild(span);
        }
      });
      el.textContent = '';
      el.appendChild(frag);
    });
  }

  /* ---------- 2. 滚动进场 ---------- */
  function initReveal() {
    const items = $$('[data-reveal]');
    if (!items.length) return;
    if (!('IntersectionObserver' in window)) { items.forEach((el) => el.classList.add('in')); return; }
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
    items.forEach((el) => io.observe(el));
    // 首屏内已经可见的元素立即触发
    requestAnimationFrame(() => {
      items.forEach((el) => { const r = el.getBoundingClientRect(); if (r.top < innerHeight * 0.92) el.classList.add('in'); });
    });
  }

  /* ---------- 3&5. 数字滚动 + 首页视频 ---------- */
  function initCounters() {
    const nums = $$('[data-count]');
    if (!nums.length) return;
    function run(el) {
      const end = parseFloat(el.dataset.count);
      const dur = parseInt(el.dataset.dur || '1600', 10);
      const t0 = performance.now();
      function tick(now) {
        const p = Math.min(1, (now - t0) / dur);
        const eased = 1 - Math.pow(1 - p, 4); // easeOutQuart
        el.textContent = String(Math.round(end * eased));
        if (p < 1) requestAnimationFrame(tick);
        else el.textContent = String(end);
      }
      requestAnimationFrame(tick);
    }
    if (reduceMotion || !('IntersectionObserver' in window)) { nums.forEach((el) => (el.textContent = el.dataset.count)); return; }
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => { if (en.isIntersecting) { run(en.target); io.unobserve(en.target); } });
    }, { threshold: 0.5 });
    nums.forEach((el) => io.observe(el));
  }

  function initHeroVideo() {
    const media = $('#heroMedia');
    const video = $('#heroVideo');
    if (!media || !video) return;
    const btn = $('#videoToggle');
    const ctrl = $('.hero-ctrl');
    const poster = $('.hero-poster');
    const sources = $$('source', video);
    const conn = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
    const slowNet = !!(conn && (conn.saveData || /(^|-)(2g|slow-2g)$/.test(conn.effectiveType || '')));
    let ready = false;       // 已有首帧，可播
    let started = false;     // 是否已把 data-src 挂上并开始下载
    let failed = false;
    let loadTimer = 0;
    let loadScheduled = false;
    let userPaused = reduceMotion || slowNet; // 减动效 / 省流 / 2G 慢网：默认不自动加载，点播放钮再下

    // 封面图加载失败 → 交给 CSS 兜底
    if (poster) {
      const markPoster = () => { if (!poster.naturalWidth) poster.classList.add('is-missing'); };
      if (poster.complete) markPoster(); else poster.addEventListener('error', markPoster);
    }

    function syncBtn() {
      if (!btn) return;
      const playing = ready && !video.paused;
      if (ctrl) ctrl.classList.toggle('paused', !playing);
      btn.classList.toggle('is-paused', !playing);
      btn.setAttribute('aria-label', playing ? '暂停背景视频' : '播放背景视频');
      btn.setAttribute('aria-pressed', String(!playing));
    }
    function fail() {
      // 还没开始下载时，<source> 暂无 src 也可能触发一次 error，忽略即可；开始加载后的失败才算真失败
      if (!started || ready || failed) return;
      failed = true;
      clearTimeout(loadTimer);
      media.classList.add('no-video');
      media.classList.toggle('no-poster', !poster || poster.classList.contains('is-missing'));
      if (ctrl) ctrl.classList.add('is-hidden');
    }

    function play() {
      const p = video.play();
      if (p && typeof p.catch === 'function') p.catch(() => { userPaused = true; syncBtn(); });
    }

    // 首屏先用 130KB 的海报图把画面撑起来；页面 load 之后才把 <source data-src> 挂上真正下载视频，
    // 这样进入网站时不会让几 MB 的视频跟 HTML/CSS/JS 抢带宽。
    function startLoad(autoplay) {
      if (started) {
        if (autoplay && ready) { userPaused = false; play(); }
        return;
      }
      started = true;
      if (autoplay) userPaused = false;
      sources.forEach((s) => { if (s.dataset.src) s.src = s.dataset.src; });
      clearTimeout(loadTimer);
      loadTimer = setTimeout(() => { if (!ready) fail(); }, 12000);
      video.load();
    }

    function scheduleLoad() {
      if (started || failed || userPaused || loadScheduled) return;
      loadScheduled = true;
      const kick = () => setTimeout(() => {
        if (started || failed || userPaused) return;
        if (document.hidden) { loadScheduled = false; return; } // 后台标签页先不加载，回到前台再起播
        startLoad(true);
      }, 280);
      if (document.readyState === 'complete') kick();
      else window.addEventListener('load', kick, { once: true });
    }

    video.addEventListener('loadeddata', () => {
      if (failed) return;
      clearTimeout(loadTimer);
      ready = true;
      media.classList.remove('no-video');
      media.classList.add('video-ready');
      if (ctrl) ctrl.classList.remove('is-hidden');
      if (userPaused) video.pause(); else play();
      syncBtn();
      onCoverScroll();
    });
    // <source> 的 error 不冒泡，用捕获阶段监听；最后一个源失败才算视频不可用
    if (sources.length) {
      const last = sources[sources.length - 1];
      last.addEventListener('error', fail);
      video.addEventListener('error', () => { if (started && !ready) fail(); });
    } else {
      video.addEventListener('error', fail);
    }

    video.addEventListener('playing', syncBtn);
    video.addEventListener('pause', syncBtn);
    video.addEventListener('canplay', () => { if (ready && !userPaused && video.paused) play(); });

    if (btn) {
      btn.addEventListener('click', () => {
        if (failed) return;
        if (video.paused) {
          if (!started) { startLoad(true); syncBtn(); return; }   // 慢网 / 省流：点一下才加载并播放
          if (!ready) { userPaused = false; syncBtn(); return; }
          userPaused = false; play();
        } else {
          userPaused = true; video.pause();
        }
        syncBtn();
      });
    }

    // 首页首屏是 sticky 整屏封面：被正文盖住大半后暂停视频省电省解码；滚回首屏再继续
    let scrollTicking = false;
    function onCoverScroll() {
      scrollTicking = false;
      if (!ready) return;
      const y = window.scrollY || window.pageYOffset || 0;
      const vh = window.innerHeight;
      if (y > vh * 0.72) {
        if (!video.paused) video.pause();
      } else if (y < vh * 0.62 && !userPaused && video.paused) {
        play();
      }
    }
    window.addEventListener('scroll', () => {
      if (!scrollTicking) { scrollTicking = true; requestAnimationFrame(onCoverScroll); }
    }, { passive: true });
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) {
        if (ready && !video.paused) video.pause();
      } else if (ready) {
        if (!userPaused && video.paused) onCoverScroll();
      } else {
        scheduleLoad();
      }
    });

    syncBtn();
    scheduleLoad();
  }

  /* ---------- 6. 首页横向年轮：进度线随滚动生长 ---------- */
  function updateEra() {
    const line = $('.era-line');
    if (!line) return;
    const r = line.getBoundingClientRect();
    const start = innerHeight * 0.78;
    const p = Math.max(0, Math.min(1, (start - r.top) / (r.height * 0.92 || 1)));
    line.style.setProperty('--era', (p * 100).toFixed(1) + '%');
  }

  /* ---------- 7. 跑马灯：克隆一份内容，实现 -50% 无缝循环 ---------- */
  function initMarquee() {
    $$('.marquee-track[data-loop]').forEach((track) => {
      track.innerHTML += track.innerHTML;
    });
  }

  /* ---------- 8. 四门导览：鼠标跟随预览图 ---------- */
  function initGatePreview() {
    const rows = $$('.gate-row[data-img]');
    if (!rows.length || !canHover || innerWidth < 1100) return;
    const box = document.createElement('div');
    box.id = 'gatePreview';
    box.setAttribute('aria-hidden', 'true');
    box.innerHTML = '<div class="media"><img alt=""></div>';
    document.body.appendChild(box);
    const img = $('img', box);
    const wrap = $('.media', box);
    let tx = 0, ty = 0, cx = 0, cy = 0, raf = 0, visible = false;

    function loop() {
      cx += (tx - cx) * 0.16;
      cy += (ty - cy) * 0.16;
      box.style.left = cx + 'px';
      box.style.top = cy + 'px';
      if (visible || Math.abs(tx - cx) > 0.5 || Math.abs(ty - cy) > 0.5) raf = requestAnimationFrame(loop);
      else raf = 0;
    }
    function show(row, e) {
      const src = row.dataset.img;
      const file = src.split('/').pop();
      wrap.dataset.file = file;
      wrap.classList.remove('is-missing');
      img.onerror = () => wrap.classList.add('is-missing');
      if (img.getAttribute('src') !== src) img.src = src;
      if (img.complete && !img.naturalWidth) wrap.classList.add('is-missing');
      visible = true;
      box.classList.add('show');
      move(e);
      if (!raf) { cx = tx; cy = ty; raf = requestAnimationFrame(loop); }
    }
    function move(e) {
      const flip = e.clientX > innerWidth * 0.62;
      const gap = Math.round(box.offsetWidth / 2 + 42);   // 跟着预览图实际大小留间距
      tx = e.clientX + (flip ? -gap : gap);
      ty = e.clientY - 8;
    }
    function hide() { visible = false; box.classList.remove('show'); }

    rows.forEach((row) => {
      row.addEventListener('mouseenter', (e) => show(row, e));
      row.addEventListener('mousemove', move);
      row.addEventListener('mouseleave', hide);
      row.addEventListener('focus', hide);
    });
    window.addEventListener('scroll', hide, { passive: true });
  }

  /* ---------- 9. 北京时间（固定东八区，不依赖访客所在时区） ---------- */
  function initClock() {
    const clocks = $$('[data-clock]');
    const nowEls = $$('[data-now]');
    const dateEls = $$('[data-date]');
    const pad = (n) => String(n).padStart(2, '0');
    const week = ['星期日', '星期一', '星期二', '星期三', '星期四', '星期五', '星期六'];
    function partOfDay(h) {
      if (h < 5) return '深夜';
      if (h < 8) return '清晨';
      if (h < 11) return '上午';
      if (h < 14) return '正午';
      if (h < 17) return '午后';
      if (h < 19) return '黄昏';
      if (h < 23) return '夜晚';
      return '深夜';
    }
    function tick() {
      const now = new Date();
      // 用 UTC+8 偏移换算，保证任何时区打开都显示北京时间
      const bj = new Date(now.getTime() + (now.getTimezoneOffset() + 480) * 60000);
      const h = bj.getHours(), m = bj.getMinutes(), s = bj.getSeconds();
      const time = `${pad(h)}:${pad(m)}:${pad(s)}`;
      clocks.forEach((el) => (el.textContent = time));
      nowEls.forEach((el) => (el.textContent = `此刻的盛京 · ${partOfDay(h)} ${time}`));
      dateEls.forEach((el) => (el.textContent = `${bj.getFullYear()} 年 ${bj.getMonth() + 1} 月 ${bj.getDate()} 日 · ${week[bj.getDay()]}`));
    }
    if (clocks.length || nowEls.length || dateEls.length) { tick(); setInterval(tick, 1000); }
  }

  /* ---------- 10. 滚动相关：进度条 / 导航 / 视差 / 回到顶部 ---------- */
  function initScroll() {
    const nav = $('#siteNav');
    const bar = $('#scrollProgress');
    const toTop = $('#toTop');
    const hero = $('.hero');
    const heroImg = $('.hero-img');
    const cover = $('.hero-cover');
    const parallaxEls = $$('[data-parallax]');
    let ticking = false;
    // 首屏视差进度带一点阻尼：滚动目标 --cover-p 0→1，逐帧逼近，松手后余势收尾更顺滑
    let coverCur = 0, coverTarget = 0, coverRaf = 0, coverInit = false;
    function paintCover() {
      cover.style.setProperty('--cover-p', coverCur.toFixed(3));
      cover.classList.toggle('is-past', coverCur > 0.34);
    }
    function stepCover() {
      coverRaf = 0;
      const diff = coverTarget - coverCur;
      if (Math.abs(diff) < 0.0015) { coverCur = coverTarget; paintCover(); return; }
      coverCur += diff * 0.16;
      paintCover();
      coverRaf = requestAnimationFrame(stepCover);
    }
    function updateCover(y) {
      /* 桌面首页的滚动进度由 js/hero-collage.js 按收缩进度写 --cover-p；手机竖屏走非钉住回退（.collage-hero 没挂 is-armed）时，这里照常写进度，首屏照样有分层视差 */
      if (!cover || reduceMotion || cover.closest('.collage-hero.is-armed')) return;
      coverTarget = Math.max(0, Math.min(1, y / innerHeight));
      if (!coverInit) { coverInit = true; coverCur = coverTarget; paintCover(); return; }
      if (!coverRaf) coverRaf = requestAnimationFrame(stepCover);
    }

    function frame() {
      ticking = false;
      const y = window.scrollY || window.pageYOffset;
      const docH = document.documentElement.scrollHeight - innerHeight;
      if (bar) bar.style.transform = `scaleX(${docH > 0 ? Math.min(1, y / docH) : 0})`;
      if (nav) nav.classList.toggle('scrolled', y > 36);
      if (toTop) toTop.classList.toggle('show', y > 640);

      // 整屏首页：滚动进度 0→1 写进 --cover-p（阻尼逼近），CSS 据此驱动分层视差、文案上浮淡出
      updateCover(y);

      if (!reduceMotion) {
        // 首屏图片：随滚动轻微下移并放大，形成视差
        if (hero && heroImg) {
          const hh = hero.offsetHeight;
          if (y < hh * 1.1) heroImg.style.transform = `translate3d(0, ${(y * 0.28).toFixed(1)}px, 0) scale(1.08)`;
        }
        parallaxEls.forEach((el) => {
          const r = el.getBoundingClientRect();
          if (r.bottom < -100 || r.top > innerHeight + 100) return;
          const speed = parseFloat(el.dataset.parallax || '0.1');
          const offset = (r.top + r.height / 2 - innerHeight / 2) * speed;
          el.style.transform = `translate3d(0, ${offset.toFixed(1)}px, 0)`;
        });
      }
      updateEra();
    }
    function onScroll() {
      if (!ticking) { ticking = true; requestAnimationFrame(frame); }
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    frame();

    if (toTop) {
      toTop.addEventListener('click', () => {
        window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' });
      });
    }
  }

  /* ---------- 启动 ---------- */
  splitTitles();
  initReveal();
  initCounters();
  initHeroVideo();
  initMarquee();
  initGatePreview();
  initClock();
  initScroll();
})();
