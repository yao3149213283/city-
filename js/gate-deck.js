/* ==========================================================================
   gate-deck.js —— 首页「五张底片，一座城」：翻面 + 扇形堆叠卡片
   参考 redomedia.co 的「Where are you in your journey?」两种效果：
   ① 卡片翻面：正面实拍照片 → 背面渐变文案（逐张错峰 rotateY 180°）；
   ② 扇形堆叠：五张卡片从叠放展开成一排，最后收拢成扇形（旋转 + 下沉 + 中心置顶）。

   桌面端（宽 ≥ 900、高 ≥ 560、未开启减少动效、Motion 可用）：
     加 .is-pinned，section 高 300svh，内部 sticky 一屏；用 Motion.scroll() 追踪本屏进度 0→1：
       p 0.04–0.36  一张黑底「沈阳」封面 → 沿竖缝切成五份并拉开
       p 0.40–0.68  中心先、两侧后，逐张翻面（rotateY 180°）露出五张实拍照片
       p 0.70–0.98  展开 → 扇形堆叠（外圈 ±13°、下沉、缩小，中心卡压在最上）
   手机 / 窄屏 / 减动效 / 矮屏 / 无 Motion：退回原生横向滑动（CSS scroll-snap），不劫持滚动。
   ========================================================================== */
(function () {
  'use strict';

  const section = document.getElementById('gate');
  const viewport = document.getElementById('deckViewport');
  const deck = document.getElementById('deck');
  if (!section || !viewport || !deck) return;

  const cards = Array.from(deck.querySelectorAll('.deck-card'));
  if (!cards.length) return;
  const bar = document.getElementById('deckBar');

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const M = window.Motion;
  const hasMotionScroll = !!(M && typeof M.scroll === 'function');
  const N = cards.length;
  const CENTER = (N - 1) / 2;

  let pinned = false;
  let cleanupScroll = null;
  let layoutRaf = 0;
  let fallbackRaf = 0;
  let metrics = null;

  const clamp01 = (v) => (v < 0 ? 0 : v > 1 ? 1 : v);
  const smooth = (t) => { t = clamp01(t); return t * t * (3 - 2 * t); };

  /* ---------- 钉住模式：滚动进度 → 展开 / 翻面 / 扇形堆叠 ---------- */
  function applyProgress(p) {
    p = clamp01(p);
    if (!pinned || !metrics) return;
    const { cardW, spreadStep, fanStep, fanDrop } = metrics;

    if (bar) bar.style.transform = 'scaleX(' + p.toFixed(4) + ')';

    const a = smooth((p - 0.04) / 0.32);   // 合拢封面 → 切成五份拉开
    const c = smooth((p - 0.70) / 0.28);   // 展开 → 扇形堆叠
    const cut = smooth((p - 0.05) / 0.26); // 圆角 / 投影从无到有

    section.style.setProperty('--cut', cut.toFixed(3));

    for (let i = 0; i < N; i++) {
      const off = i - CENTER;
      const ao = Math.abs(off);

      // 翻面：中心先翻，向外每张晚 0.04
      const flip = smooth((p - (0.40 + ao * 0.04)) / 0.20);

      // 姿态 A：一张严丝合缝的整封面（每张卡是 1/5 竖条）
      const txA = off * cardW;
      const tyA = 0;
      const rotA = 0;
      const scA = 1;

      // 姿态 B：切开成一排，留下竖缝
      const txB = off * spreadStep;
      const tyB = 0;
      const rotB = 0;
      const scB = 1;

      // 姿态 C：扇形堆叠（中心正、两侧外倾并下沉，压到后面）
      const txC = off * fanStep;
      const tyC = ao * fanDrop;
      const rotC = off * 6.5;
      const scC = 1 - ao * 0.045;

      let tx = txA + (txB - txA) * a;
      let ty = tyA + (tyB - tyA) * a;
      let rot = rotA + (rotB - rotA) * a;
      let sc = scA + (scB - scA) * a;

      tx += (txC - txB) * c;
      ty += (tyC - tyB) * c;
      rot += (rotC - rotB) * c;
      sc += (scC - scB) * c;

      // 翻面时轻轻抬一下，有“抽离桌面”的手感
      const arc = Math.sin(flip * Math.PI);
      ty -= arc * 10;
      sc += arc * 0.015;

      const card = cards[i];
      card.style.setProperty('--tx', tx.toFixed(2) + 'px');
      card.style.setProperty('--ty', ty.toFixed(2) + 'px');
      card.style.setProperty('--rot', rot.toFixed(2) + 'deg');
      card.style.setProperty('--scale', sc.toFixed(4));
      card.style.setProperty('--flip', flip.toFixed(4));
      card.style.setProperty('--z', String(5 - ao));
    }
  }

  function measureProgress() {
    const top = section.getBoundingClientRect().top + window.scrollY;
    const span = section.offsetHeight - window.innerHeight;
    return span > 0 ? (window.scrollY - top) / span : 0;
  }

  function measureMetrics() {
    const r = cards[0].getBoundingClientRect();
    const cardW = r.width || 240;
    const cardH = r.height || cardW / 0.72;
    const stageW = viewport.clientWidth || window.innerWidth;
    const gap = Math.min(28, Math.max(10, stageW * 0.018));
    // 切开后的间距：优先取自然间距，超宽时按屏宽收一点，保证五张都在屏内
    let spreadStep = cardW + gap;
    const maxStep = (stageW - 48 - cardW) / Math.max(1, N - 1);
    if (spreadStep > maxStep) spreadStep = Math.max(cardW, maxStep);
    const fanStep = cardW * 0.92;
    const drop = window.innerHeight < 700 ? 0.045 : 0.075;
    metrics = { cardW, cardH, spreadStep, fanStep, fanDrop: cardH * drop };
  }

  function unbindScroll() {
    if (cleanupScroll) {
      try { cleanupScroll(); } catch (e) { /* ignore */ }
      cleanupScroll = null;
    }
  }

  function clearCardVars() {
    for (let i = 0; i < cards.length; i++) {
      const st = cards[i].style;
      st.removeProperty('--tx'); st.removeProperty('--ty'); st.removeProperty('--rot');
      st.removeProperty('--scale'); st.removeProperty('--flip'); st.removeProperty('--z');
    }
  }

  function enterPin() {
    if (pinned) return;
    pinned = true;
    section.classList.add('is-pinned');
    measureMetrics();

    section.style.setProperty('--cut', '0');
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
      exitPin();
      return;
    }
    applyProgress(measureProgress());
  }

  function exitPin() {
    if (pinned) {
      pinned = false;
      unbindScroll();
      section.classList.remove('is-pinned');
      clearCardVars();
      section.style.removeProperty('--cut');
    } else {
      section.classList.remove('is-pinned');
    }
    metrics = null;
    syncFallback();
  }

  /* ---------- 原生横向滑动（手机 / 窄屏 / 减动效 / 无 Motion） ---------- */
  function syncFallback() {
    if (pinned) return;
    const max = Math.max(0, viewport.scrollWidth - viewport.clientWidth);
    const p = max > 0 ? clamp01(viewport.scrollLeft / max) : 0;
    if (bar) bar.style.transform = 'scaleX(' + p.toFixed(4) + ')';
  }

  function onFallbackScroll() {
    if (pinned || fallbackRaf) return;
    fallbackRaf = requestAnimationFrame(() => {
      fallbackRaf = 0;
      syncFallback();
    });
  }
  viewport.addEventListener('scroll', onFallbackScroll, { passive: true });

  /* ---------- 布局：决定钉住还是原生横向滑动 ---------- */
  function layout() {
    const canPin = !reduceMotion && hasMotionScroll && window.innerWidth >= 960 && window.innerHeight >= 560;
    if (canPin) {
      if (pinned) {
        measureMetrics();
        applyProgress(measureProgress());
      } else {
        enterPin();
      }
    } else {
      exitPin();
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

  /* 启动 */
  layout();
})();
