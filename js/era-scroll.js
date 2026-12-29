/* ==========================================================================
   era-scroll.js —— 首页「长子年轮」横向滚动时间画廊
   · 桌面端（宽 ≥ 900、高 ≥ 560、未开启减少动效、Motion 可用）：
     section 被撑高，内部 .era-sticky 钉住一屏；Motion.scroll() 追踪竖向滚动进度，
     .era-track 随进度横向左移；每张卡片按与当前焦点的距离缩放 / 提亮，
     底部年份进度线与计数同步；点击年份平滑跳到对应卡片。
   · 手机 / 减动效 / 矮屏 / 无 Motion：不加 .era--pin，退回原生横向滑动（CSS scroll-snap）。
   · 卡片悬停：参考 React Bits TiltedCard / SpotlightCard —— 指针倾角、图内视差、
     径向高光与内描边（CSS 变量驱动，纯 transform / opacity）。
   ========================================================================== */
(function () {
  'use strict';

  const section = document.getElementById('era');
  const viewport = document.getElementById('eraViewport');
  const track = document.getElementById('eraTrack');
  if (!section || !viewport || !track) return;

  const cards = Array.from(track.querySelectorAll('.era-card'));
  if (!cards.length) return;
  const frames = cards.map((c) => c.querySelector('.era-frame'));
  const jumpBtns = Array.from(section.querySelectorAll('[data-jump]'));
  const bar = document.getElementById('eraBar');
  const curLabel = section.querySelector('.era-cur');

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const canHover = window.matchMedia('(any-pointer: fine)').matches;
  const M = window.Motion;
  const hasMotionScroll = !!(M && typeof M.scroll === 'function');

  let pinned = false;
  let travel = 0;
  let activeIdx = -1;
  let cleanupScroll = null;
  let layoutRaf = 0;
  let fallbackRaf = 0;

  const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
  const pad2 = (n) => String(n).padStart(2, '0');

  function setActive(i, bounce) {
    i = Math.max(0, Math.min(cards.length - 1, i));
    if (i === activeIdx) return;
    activeIdx = i;
    cards.forEach((c, k) => c.classList.toggle('is-active', k === i));
    jumpBtns.forEach((b, k) => {
      b.classList.toggle('is-active', k === i);
      if (k === i) b.setAttribute('aria-current', 'step');
      else b.removeAttribute('aria-current');
    });
    if (curLabel) curLabel.textContent = pad2(i + 1);
    // 参考 Motion：卡片切换时让计数轻弹一下（克制的弹簧）
    if (bounce && !reduceMotion && M && typeof M.animate === 'function' && curLabel) {
      M.animate(curLabel, { scale: [1.22, 1] }, { type: 'spring', stiffness: 420, damping: 18, mass: 0.6 });
    }
  }

  /* ---------- 钉住模式：竖向进度 → 横向移动 ---------- */
  function applyProgress(p) {
    p = clamp01(p);
    if (!pinned || travel <= 0) return;
    const x = p * travel;
    track.style.transform = 'translate3d(' + (-x).toFixed(2) + 'px,0,0)';
    const pos = p * (cards.length - 1);
    for (let i = 0; i < cards.length; i++) {
      const near = Math.max(0, 1 - Math.abs(i - pos) * 1.05);
      cards[i].style.setProperty('--near', near.toFixed(3));
    }
    if (bar) bar.style.transform = 'scaleX(' + p.toFixed(4) + ')';
    setActive(Math.round(pos), true);
  }

  function measureProgress() {
    const top = section.getBoundingClientRect().top + window.scrollY;
    return travel > 0 ? (window.scrollY - top) / travel : 0;
  }

  function unbindScroll() {
    if (cleanupScroll) {
      try { cleanupScroll(); } catch (e) { /* ignore */ }
      cleanupScroll = null;
    }
  }

  function enterPin() {
    if (pinned) return;
    pinned = true;
    section.classList.add('era--pin');
    activeIdx = -1; // 让首次 applyProgress 正确刷新激活态
    // 先让浏览器应用 .era--pin 布局（track 宽度由卡片尺寸决定）
    travel = Math.max(0, track.scrollWidth - viewport.clientWidth);
    if (travel <= 0) { exitPin(); return; }
    section.style.setProperty('--era-travel', travel + 'px');

    if (hasMotionScroll) {
      try {
        cleanupScroll = M.scroll(
          (progress) => applyProgress(progress),
          { target: section, offset: ['start start', 'end end'] }
        );
      } catch (e) {
        cleanupScroll = null;
      }
    }
    if (!cleanupScroll) {
      // Motion 不可用或注册失败：退回原生横向滑动，不劫持竖向滚动
      exitPin();
      return;
    }
    applyProgress(measureProgress());
  }

  function exitPin() {
    if (!pinned) {
      section.classList.remove('era--pin');
      return;
    }
    pinned = false;
    unbindScroll();
    section.classList.remove('era--pin');
    section.style.removeProperty('--era-travel');
    track.style.transform = '';
    for (let i = 0; i < cards.length; i++) cards[i].style.removeProperty('--near');
    activeIdx = -1;
    syncFallback();
  }

  /* ---------- 原生横向滑动（手机 / 减动效 / 矮屏 / 无 Motion） ---------- */
  function syncFallback() {
    if (pinned) return;
    const max = Math.max(0, viewport.scrollWidth - viewport.clientWidth);
    const p = max > 0 ? clamp01(viewport.scrollLeft / max) : 0;
    if (bar) bar.style.transform = 'scaleX(' + p.toFixed(4) + ')';
    setActive(Math.round(p * (cards.length - 1)), false);
  }

  function onFallbackScroll() {
    if (pinned || fallbackRaf) return;
    fallbackRaf = requestAnimationFrame(() => {
      fallbackRaf = 0;
      syncFallback();
    });
  }
  viewport.addEventListener('scroll', onFallbackScroll, { passive: true });

  /* ---------- 布局：决定钉住还是原生滑动，并量出横向行程 ---------- */
  function layout() {
    const canPin = !reduceMotion && hasMotionScroll && window.innerWidth >= 900 && window.innerHeight >= 560;
    if (canPin) {
      // 重新量一次（窗口尺寸变化后卡片宽高会变）
      measureAndPin();
    } else {
      exitPin();
      syncFallback();
    }
  }

  function measureAndPin() {
    if (pinned) {
      // 已钉住时更新行程，不需要重绑
      const next = Math.max(0, track.scrollWidth - viewport.clientWidth);
      if (next <= 0) { exitPin(); return; }
      travel = next;
      section.style.setProperty('--era-travel', travel + 'px');
      applyProgress(measureProgress());
      return;
    }
    enterPin();
  }

  function scheduleLayout() {
    if (layoutRaf) return;
    layoutRaf = requestAnimationFrame(() => {
      layoutRaf = 0;
      layout();
    });
  }
  window.addEventListener('resize', scheduleLayout);

  /* ---------- 年份跳转 ---------- */
  function jumpTo(i) {
    const card = cards[i];
    if (!card) return;
    const behavior = reduceMotion ? 'auto' : 'smooth';
    if (pinned) {
      const top = section.getBoundingClientRect().top + window.scrollY;
      const target = top + (i / (cards.length - 1)) * travel + 1;
      window.scrollTo({ top: target, behavior });
    } else {
      const vr = viewport.getBoundingClientRect();
      const cr = card.getBoundingClientRect();
      const left = viewport.scrollLeft + (cr.left - vr.left) - (viewport.clientWidth - cr.width) / 2;
      viewport.scrollTo({ left, behavior });
    }
  }
  jumpBtns.forEach((b, i) => {
    b.addEventListener('click', () => jumpTo(i));
  });

  /* ---------- 悬停倾角 / 光斑（React Bits TiltedCard / SpotlightCard 思路） ---------- */
  if (canHover && !reduceMotion) {
    frames.forEach((frame) => {
      if (!frame) return;
      frame.addEventListener('pointermove', (e) => {
        if (e.pointerType === 'touch') return;
        const r = frame.getBoundingClientRect();
        if (!r.width || !r.height) return;
        const nx = Math.max(-0.5, Math.min(0.5, (e.clientX - r.left) / r.width - 0.5));
        const ny = Math.max(-0.5, Math.min(0.5, (e.clientY - r.top) / r.height - 0.5));
        frame.classList.add('is-tilting');
        frame.style.setProperty('--px', nx.toFixed(3));
        frame.style.setProperty('--py', ny.toFixed(3));
        frame.style.setProperty('--gx', ((nx + 0.5) * 100).toFixed(1) + '%');
        frame.style.setProperty('--gy', ((ny + 0.5) * 100).toFixed(1) + '%');
      });
      frame.addEventListener('pointerleave', () => {
        frame.classList.remove('is-tilting');
        frame.style.setProperty('--px', '0');
        frame.style.setProperty('--py', '0');
        frame.style.setProperty('--gx', '50%');
        frame.style.setProperty('--gy', '50%');
      });
    });
  }

  /* ---------- 启动 ---------- */
  layout();
})();
