/* ==========================================================================
   hero-sky.js —— 首页首屏「黄昏天际线」视差与呼吸光效（标题夹层对齐 + 指针视差 + Motion）
   0) 标题夹层对齐：.hero-title-wrap（盛京）已从 .hero-content 移进 .hero-media，夹在场景底片（z1）
      与城市前景剪影（z3）之间。这里按 .hero-content 里的同高占位块 .hero-title-spacer 实时量出
      高度 --tl-h 与纵向位置 --tl-y，写回 .hero-cover，让标题层和原排版逐像素对齐（窗口缩放 /
      断点切换 / 字体回填 / 开场动画结束都会重新对齐）。
   1) 指针视差：桌面指针在首屏内移动时，把归一化位置 -1…1 以阻尼（0.085）写进 --hx / --hy；
      CSS 据此让底片 + 前景剪影一起反向漂移（-20px / -12px）、晚霞云雾与太阳光斑跟随、
      毛笔标题同向轻移（+14px / +9px，与背景反向 → 夹在中间的纵深）。
      滚动视差 --cover-p 桌面由 js/hero-collage.js、手机回退由 js/ui.js 写入，驱动
      底片 / 剪影缓慢下沉推近，标题比天际线更快上移（从楼群背后滑过去）并渐隐。
   2) Motion 动效（js/vendor/motion.min.js）：
      · 「盛京」标题整块缓慢浮动（y 0 → -7 → 0，7s 循环）
      · 标题背后金色光晕呼吸（scale 1 → 1.1，opacity .55 → .82）
      · 画面右上方太阳光斑呼吸（scale 1 → 1.08，9.5s 循环）
   减动效 / 无 Motion：只保留静态画面与金色毛笔字；触摸设备不做指针视差。
   ========================================================================== */
(function () {
  'use strict';

  const section = document.querySelector('.hero-cover.hero-sky');
  if (!section) return;
  /* 指针视差以钉住的整屏舞台为基准，收缩成卡片期间坐标不会跳变 */
  const hitArea = document.querySelector('.collage-hero__sticky') || section;
  const collage = document.querySelector('.collage-hero');

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const M = window.Motion;

  /* ---------- 0. 「盛京」夹层对齐 ----------
     标题已从 .hero-content 移到 .hero-media 里（夹在场景底片 z1 与城市剪影 z3 之间），
     排版仍靠 .hero-content 里的 .hero-title-spacer 占位块撑住。这里把占位块的高度写进 --tl-h，
     再把占位块在整屏首屏里的纵向位置写进 --tl-y，标题层据此绝对定位，和原布局逐像素对齐。
     用 offsetTop 逐级累加（只读布局坐标），不受 hero-media 缩放、指针位移等 transform 影响。 */
  const spacer = section.querySelector('.hero-title-spacer');
  const titleLayer = section.querySelector('.hero-title-layer');
  const titleWrap = section.querySelector('.hero-title-wrap');

  function offsetTopIn(el, root) {
    let y = 0;
    while (el && el !== root) {
      y += el.offsetTop;
      el = el.offsetParent;
    }
    return el === root ? y : NaN;
  }

  let syncRaf = 0;
  function syncTitleLayer() {
    syncRaf = 0;
    if (!spacer || !titleLayer || !titleWrap) return;
    const h = titleWrap.offsetHeight;
    if (h) section.style.setProperty('--tl-h', h + 'px');
    const y = offsetTopIn(spacer, section);
    if (!isNaN(y)) section.style.setProperty('--tl-y', y + 'px');
  }
  function requestSync() {
    if (!syncRaf) syncRaf = requestAnimationFrame(syncTitleLayer);
  }
  function requestSyncSoon() {
    requestSync();
    /* 断点切换 / 字体回填后布局会再跳一拍：补两次延迟对齐 */
    setTimeout(requestSync, 120);
    setTimeout(requestSync, 420);
  }
  syncTitleLayer();
  window.addEventListener('resize', requestSyncSoon, { passive: true });
  window.addEventListener('orientationchange', requestSyncSoon, { passive: true });
  window.addEventListener('load', requestSyncSoon);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(requestSyncSoon);
  /* 字号 / 文案换行变化时（断点切换、字体替换）ResizeObserver 兜底重新对齐 */
  if (typeof ResizeObserver === 'function') {
    const content = section.querySelector('.hero-content');
    if (content) new ResizeObserver(requestSync).observe(content);
  }
  /* 开场动画结束（intro-on 移除）后字宽可能变化，补一次对齐 */
  new MutationObserver(requestSyncSoon).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });

  /* ---------- 1. 指针视差（阻尼跟随，指针停下后自动收尾） ---------- */
  if (finePointer && !reduceMotion) {
    let tx = 0, ty = 0, cx = 0, cy = 0, raf = 0;

    function paint() {
      section.style.setProperty('--hx', cx.toFixed(3));
      section.style.setProperty('--hy', cy.toFixed(3));
    }

    function step() {
      raf = 0;
      cx += (tx - cx) * 0.085;
      cy += (ty - cy) * 0.085;
      if (Math.abs(tx - cx) < 0.0012 && Math.abs(ty - cy) < 0.0012) {
        cx = tx; cy = ty;
        paint();
        return;
      }
      paint();
      raf = requestAnimationFrame(step);
    }

    function kick() {
      if (!raf) raf = requestAnimationFrame(step);
    }

    function onMove(e) {
      if (e.pointerType === 'touch') return;
      const r = hitArea.getBoundingClientRect();
      if (r.bottom <= 0 || r.top >= window.innerHeight) return; // 首屏舞台离开视口后不再响应
      tx = Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width - 0.5) * 2));
      ty = Math.max(-1, Math.min(1, ((e.clientY - r.top) / r.height - 0.5) * 2));
      kick();
    }

    function rest() {
      tx = 0; ty = 0;
      kick();
    }

    window.addEventListener('pointermove', onMove, { passive: true });
    document.addEventListener('pointerleave', rest);
    window.addEventListener('blur', rest);

    /* 滚动到首屏以下时顺手归零，避免下次回来时残留偏移 */
    window.addEventListener('scroll', () => {
      const limit = collage ? collage.offsetHeight : window.innerHeight * 1.05;
      if (window.scrollY > limit && (tx !== 0 || ty !== 0)) rest();
    }, { passive: true });
  }

  /* ---------- 2. Motion：标题浮动 + 金晕呼吸 + 太阳光斑呼吸 ---------- */
  if (!reduceMotion && M && typeof M.animate === 'function') {
    const wrap = section.querySelector('.hero-title-wrap');
    const glow = section.querySelector('.hero-title-glow');
    const sun = section.querySelector('.hero-sun');

    if (wrap) {
      M.animate(wrap, { y: [0, -7, 0] }, { duration: 7, repeat: Infinity, ease: 'easeInOut' });
    }
    if (glow) {
      M.animate(glow, { scale: [1, 1.1, 1], opacity: [.55, .82, .55] }, { duration: 6.4, repeat: Infinity, ease: 'easeInOut' });
    }
    if (sun) {
      M.animate(sun, { scale: [1, 1.08, 1], opacity: [.62, .86, .62] }, { duration: 9.5, repeat: Infinity, ease: 'easeInOut', delay: .6 });
    }
  }
})();
