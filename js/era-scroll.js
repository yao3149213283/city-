/* ==========================================================================
   era-scroll.js —— 首页「长子年轮」全屏横向滑动章节（NatGeo「Into the Amazon」式）
   · 桌面端（宽 ≥ 960、高 ≥ 560、未开启减少动效、Motion 可用）：
     section 被撑高，内部 .era2-stage 钉住一屏；Motion.scroll() 追踪竖向滚动进度，
     .era2-track 随进度横向左移（每滚 0.9 屏 → 推进 1 屏）；每个 panel 逐帧写入
     --off（相对视口的偏移，单位 = 屏宽）与 --enter（0→1 进场进度）：
     背景图 / 巨型年份 / 文案做视差，文案 .era2-anim 依次上浮浮现；
     左侧章节轨、右上计数、底部年代导航与进度线同步，点击年份平滑跳到对应章节。
   · 手机 / 窄屏 / 减动效 / 矮屏 / 无 Motion：不加 .is-pinned，退回原生横向滑动
     （CSS scroll-snap）；仍按 scrollLeft 写 --off / --enter，视差与进场照常。
   ========================================================================== */
(function () {
  'use strict';

  const section = document.getElementById('era');
  const viewport = document.getElementById('eraViewport');
  const track = document.getElementById('eraTrack');
  if (!section || !viewport || !track) return;

  const panels = Array.from(track.querySelectorAll('.era2-panel'));
  const N = panels.length;
  if (N < 2) return;

  const imgs = Array.from(track.querySelectorAll('.era2-bg img'));
  const jumps = Array.from(section.querySelectorAll('.era2-jump[data-jump]'));
  const railLabel = document.getElementById('eraRailLabel');
  const railFill = document.getElementById('eraRailFill');
  const ticks = Array.from(section.querySelectorAll('#eraRailTicks i'));
  const countNow = document.getElementById('eraCountNow');
  const bar = document.getElementById('eraBar');

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const M = window.Motion;
  const hasScroll = !!(M && typeof M.scroll === 'function');

  const SCROLL_PER_PANEL = 0.9;   // 竖向滚过 0.9 屏 → 横向推进 1 屏
  const ENTER_FROM = 0.92;        // --off 到 0.92 屏时文案开始进场
  const ENTER_SPAN = 0.6;         // 再推进 0.6 屏文案全部到位
  const SPRING_PULSE = { type: 'spring', stiffness: 420, damping: 18, mass: 0.6 };

  let pinned = false;
  let panelW = 0;
  let travel = 0;       // 横向总行程（px）
  let scrollPx = 0;     // 钉住时竖向滚动总长（px）
  let cleanupScroll = null;
  let activeIdx = -1;
  let layoutRaf = 0;
  let fallbackRaf = 0;

  const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
  const pad2 = (n) => (n < 10 ? '0' + n : '' + n);
  const sectionTop = () => section.getBoundingClientRect().top + window.scrollY;

  /* ---------- 当前章节：左侧章节轨 / 右上计数 / 底部年代导航 ---------- */
  function setActive(i, pulse) {
    i = Math.max(0, Math.min(N - 1, i));
    if (i === activeIdx) return;
    const prev = activeIdx;
    activeIdx = i;

    panels.forEach((p, k) => p.classList.toggle('is-active', k === i));

    const label = panels[i].getAttribute('data-rail') || '';
    if (railLabel && label && railLabel.textContent !== label) {
      railLabel.textContent = label;
      if (pulse && prev >= 0 && !reduceMotion && M && typeof M.animate === 'function') {
        M.animate(railLabel, { opacity: [0, 1], y: [8, 0] }, { duration: 0.38, ease: [0.16, 1, 0.3, 1] });
      }
    }

    ticks.forEach((t, k) => {
      t.classList.toggle('is-on', k === i);
      t.classList.toggle('is-past', k < i);
    });

    if (countNow) {
      countNow.textContent = pad2(i + 1);
      if (pulse && prev >= 0 && !reduceMotion && M && typeof M.animate === 'function') {
        M.animate(countNow, { scale: [1.24, 1] }, SPRING_PULSE);
      }
    }

    const isScene = panels[i].classList.contains('era2-scene');
    const sceneIdx = i - 1;
    section.classList.toggle('is-scenes', isScene && sceneIdx >= 0 && sceneIdx < jumps.length);
    jumps.forEach((b, k) => {
      const on = isScene && k === sceneIdx;
      b.classList.toggle('is-active', on);
      if (on) b.setAttribute('aria-current', 'step');
      else b.removeAttribute('aria-current');
    });
  }

  /* ---------- 进度 → 横向位移 + 视差 + 进场 ---------- */
  function applyProgress(p) {
    p = clamp01(p);
    const pos = p * (N - 1);

    if (pinned) {
      track.style.transform = 'translate3d(' + (-(pos * panelW)).toFixed(2) + 'px,0,0)';
    }

    if (!reduceMotion) {
      for (let i = 0; i < N; i++) {
        const off = i - pos;
        panels[i].style.setProperty('--off', off.toFixed(4));
        panels[i].style.setProperty('--enter', clamp01((ENTER_FROM - off) / ENTER_SPAN).toFixed(4));
      }
    }

    const prog = pos / (N - 1);
    if (railFill) railFill.style.transform = 'scaleY(' + prog.toFixed(4) + ')';
    if (bar) bar.style.transform = 'scaleX(' + prog.toFixed(4) + ')';

    setActive(Math.round(pos), true);
  }

  function measureProgress() {
    return scrollPx > 0 ? clamp01((window.scrollY - sectionTop()) / scrollPx) : 0;
  }

  /* ---------- 钉住一屏：竖向滚动 → 横向推进 ---------- */
  function measure() {
    panelW = viewport.clientWidth || window.innerWidth || 1;
    const total = track.scrollWidth || panelW * N;
    travel = Math.max(0, total - panelW);
    scrollPx = Math.round(travel * SCROLL_PER_PANEL);
    section.style.setProperty('--era2-scroll', scrollPx + 'px');
  }

  function enterPin() {
    pinned = true;
    section.classList.add('is-pinned');
    // 钉住后整条轨道在 overflow:hidden 的舞台里平移，浏览器不会主动加载 lazy 图：统一改 eager
    imgs.forEach((img) => { if (img.loading !== 'eager') img.loading = 'eager'; });
    measure();
    if (travel <= 0 || scrollPx <= 0) { exitPin(); return; }

    if (hasScroll) {
      try {
        cleanupScroll = M.scroll(
          (progress) => { if (pinned) applyProgress(progress); },
          { target: section, offset: ['start start', 'end end'] }
        );
      } catch (e) {
        cleanupScroll = null;
      }
    }
    if (!cleanupScroll) { exitPin(); return; }

    activeIdx = -1; // 强制刷新一次激活态（不触发弹跳）
    applyProgress(measureProgress());
  }

  function exitPin() {
    pinned = false;
    if (cleanupScroll) {
      try { cleanupScroll(); } catch (e) { /* ignore */ }
      cleanupScroll = null;
    }
    section.classList.remove('is-pinned');
    section.style.removeProperty('--era2-scroll');
    track.style.transform = '';
    panels.forEach((p) => {
      p.style.removeProperty('--off');
      p.style.removeProperty('--enter');
    });
    activeIdx = -1;
  }

  /* ---------- 原生横向滑动（手机 / 窄屏 / 减动效 / 无 Motion） ---------- */
  function syncFallback() {
    if (pinned) return;
    const max = Math.max(0, viewport.scrollWidth - viewport.clientWidth);
    applyProgress(max > 0 ? clamp01(viewport.scrollLeft / max) : 0);
  }

  function onFallbackScroll() {
    if (pinned || fallbackRaf) return;
    fallbackRaf = requestAnimationFrame(() => {
      fallbackRaf = 0;
      syncFallback();
    });
  }
  viewport.addEventListener('scroll', onFallbackScroll, { passive: true });

  /* ---------- 布局：决定钉住还是原生横滑 ---------- */
  function canPinNow() {
    return !reduceMotion && hasScroll && window.innerWidth >= 960 && window.innerHeight >= 560;
  }

  function layout() {
    if (canPinNow()) {
      if (!pinned) {
        enterPin();
      } else {
        // 已钉住：窗口尺寸变化后重新量行程，并按当前滚动位置刷新进度
        measure();
        if (travel <= 0 || scrollPx <= 0) { exitPin(); syncFallback(); return; }
        applyProgress(measureProgress());
      }
    } else {
      if (pinned) {
        const keep = Math.max(0, activeIdx);
        exitPin();
        // 从钉住切回原生横滑时，尽量停在原来那一屏
        if (keep > 0) viewport.scrollLeft = keep * (viewport.clientWidth || 1);
      }
      syncFallback();
    }
  }

  function scheduleLayout() {
    if (layoutRaf) return;
    layoutRaf = requestAnimationFrame(() => {
      layoutRaf = 0;
      layout();
    });
  }
  window.addEventListener('resize', scheduleLayout);
  window.addEventListener('orientationchange', scheduleLayout);
  window.addEventListener('load', scheduleLayout);
  if (document.fonts && document.fonts.ready && typeof document.fonts.ready.then === 'function') {
    document.fonts.ready.then(scheduleLayout).catch(() => {});
  }

  /* ---------- 底部年代跳转 ---------- */
  function jumpTo(panelIdx) {
    if (panelIdx < 0 || panelIdx >= N) return;
    const behavior = reduceMotion ? 'auto' : 'smooth';
    if (pinned) {
      const target = sectionTop() + (panelIdx / (N - 1)) * scrollPx + 1;
      window.scrollTo({ top: target, behavior });
    } else {
      viewport.scrollTo({ left: panels[panelIdx].offsetLeft, behavior });
    }
  }

  jumps.forEach((b) => {
    b.addEventListener('click', () => {
      const k = parseInt(b.getAttribute('data-jump'), 10);
      if (!isNaN(k)) jumpTo(k + 1);
    });
  });

  /* ---------- 启动 ---------- */
  layout();
})();
