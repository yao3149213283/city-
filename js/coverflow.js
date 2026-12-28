/* ==========================================================================
   coverflow.js —— 首页 3D 卡片轮播（原生实现，无任何依赖）
   交互：
   · 鼠标 / 触摸按住左右拖拽，位移超过阈值切换上一张 / 下一张
   · 点击两侧卡片切到中间；点击正中卡片进入对应页面
   · ← → 方向键、底部圆点、两侧箭头均可切换
   · 自动轮播（4.5s 一张）：鼠标停在上面也不停；只有拖拽中、页面切到后台、滚出视口时暂停；
     手动操作（拖拽 / 点箭头、圆点、卡片 / 方向键）后短暂重置计时，再继续自动切换
   实现关键：
   · perspective 在 .stage，transform 在 .card 上由 JS 计算
   · 中间卡片正视放大，两侧卡片 rotateY + translateZ + scale + 变暗虚化
   · CSS transition 使用 cubic-bezier(.2,.8,.3,1)，拖拽过程中关闭过渡
   ========================================================================== */
(function () {
  'use strict';

  const stage = document.getElementById('coverflowStage');
  if (!stage) return;
  const wrap = stage.closest('.coverflow');
  const cards = Array.from(stage.querySelectorAll('.card'));
  const dotsBox = wrap.querySelector('.cf-dots');
  const countNow = wrap.querySelector('.cf-num');
  const prevBtn = wrap.querySelector('.cf-arrow--prev');
  const nextBtn = wrap.querySelector('.cf-arrow--next');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const N = cards.length;
  let index = 0;
  let dragX = 0;
  let dragging = false;
  let moved = false;
  let startX = 0, startY = 0, pointerId = null, lastX = 0;
  let autoTimer = 0;
  let autoKick = 0;
  let visible = true;
  let justDragged = false;
  const DRAG_THRESHOLD = 62; // 切换阈值（px）
  const AUTO_MS = 4500;

  /* ---------- 生成圆点 ---------- */
  const dots = cards.map((card, i) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'cf-dot';
    b.setAttribute('aria-label', `切换到第 ${i + 1} 张：${(card.querySelector('.card-title') || {}).textContent || ''}`);
    b.addEventListener('click', () => { go(i); restartAuto(); });
    dotsBox.appendChild(b);
    return b;
  });

  /* ---------- 核心：根据 index 与拖拽位移计算每张卡片的 transform ---------- */
  function layout() {
    const stageW = stage.clientWidth;
    const cardW = cards[0].offsetWidth || 600;
    const tight = stageW < 720;
    cards.forEach((card, i) => {
      // 以环形最短路径计算相对位置，保证 5 张卡片左右各 2 张
      let off = i - index;
      if (off > N / 2) off -= N;
      if (off < -N / 2) off += N;
      const abs = Math.abs(off);
      let x = 0, z = 0, ry = 0, s = 1;
      if (abs === 0) {
        x = 0; z = 0; ry = 0; s = 1;
      } else if (abs === 1) {
        x = off * cardW * (tight ? 0.74 : 0.64);
        z = -150; ry = -off * 26; s = tight ? 0.84 : 0.82;
      } else {
        x = off * cardW * (tight ? 0.96 : 1.04);
        z = -400; ry = -off * 32; s = 0.64;
      }
      // 拖拽时所有卡片跟随位移（中间跟得最多，两侧递减）
      x += dragX * (abs === 0 ? 1 : 0.5);
      card.style.transform = `translate(-50%, -50%) translateX(${x.toFixed(1)}px) translateZ(${z}px) rotateY(${ry}deg) scale(${s})`;
      card.style.zIndex = String(10 - abs);
      card.classList.toggle('active', off === 0);
      card.classList.toggle('is-far', abs >= 2);
      card.classList.toggle('is-left', off < 0);
      card.classList.toggle('is-right', off > 0);
      card.setAttribute('aria-hidden', off === 0 ? 'false' : 'true');
      card.tabIndex = off === 0 ? 0 : -1;
    });
    dots.forEach((d, i) => d.classList.toggle('is-active', i === index));
    if (countNow) countNow.textContent = String(index + 1).padStart(2, '0');
  }

  function go(next) {
    index = (next + N) % N;
    dragX = 0;
    layout();
  }
  const prev = () => go(index - 1);
  const next = () => go(index + 1);

  /* ---------- 拖拽：pointerdown → pointermove → pointerup ---------- */
  stage.addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    dragging = true; moved = false;
    startX = lastX = e.clientX; startY = e.clientY;
    pointerId = e.pointerId;
    stage.classList.add('is-dragging');
    stopAuto();
  });
  window.addEventListener('pointermove', (e) => {
    if (!dragging || e.pointerId !== pointerId) return;
    const dx = e.clientX - startX;
    const dy = e.clientY - startY;
    if (!moved && Math.abs(dx) > 8 && Math.abs(dx) > Math.abs(dy)) moved = true;
    if (moved) {
      dragX = dx * 0.92;
      layout();
      e.preventDefault && e.preventDefault();
    }
    lastX = e.clientX;
  }, { passive: false });
  function endDrag(e) {
    if (!dragging || e.pointerId !== pointerId) return;
    dragging = false;
    stage.classList.remove('is-dragging');
    const dx = lastX - startX;
    if (moved && Math.abs(dx) > DRAG_THRESHOLD) {
      dx < 0 ? next() : prev();
    } else {
      dragX = 0;
      layout();
    }
    if (moved) {
      justDragged = true;
      setTimeout(() => { justDragged = false; }, 80);
    }
    moved = false;
    restartAuto();
  }
  window.addEventListener('pointerup', endDrag);
  window.addEventListener('pointercancel', endDrag);

  /* 卡片点击：拖拽后拦截；点两侧卡片先切到中间；中间卡片放行原生链接 */
  cards.forEach((card, i) => {
    card.addEventListener('click', (e) => {
      if (justDragged) { e.preventDefault(); return; }
      if (i !== index) { e.preventDefault(); go(i); }
      restartAuto();   // 点中当前卡片进入页面时也先重置计时（返回后从 4.5s 重新数）
    });
    // 键盘 Tab 聚焦到两侧卡片时先切到中间；鼠标点击交给下面的 click 处理（避免点一下就直接跳走）
    card.addEventListener('focus', () => {
      if (i !== index && card.matches(':focus-visible')) go(i);
    });
    card.setAttribute('draggable', 'false');
  });

  /* ---------- 箭头 / 键盘 ---------- */
  if (prevBtn) prevBtn.addEventListener('click', () => { prev(); restartAuto(); });
  if (nextBtn) nextBtn.addEventListener('click', () => { next(); restartAuto(); });
  stage.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') { e.preventDefault(); prev(); restartAuto(); }
    else if (e.key === 'ArrowRight') { e.preventDefault(); next(); restartAuto(); }
  });

  /* ---------- 自动轮播 ----------
     不因鼠标悬停而暂停（很多人把鼠标停在轮播上，会以为“不会自动切”）；
     只有正在拖拽、页面在后台、或轮播滚出视口时才停。
     手动切换后重新计时，避免刚点完立刻又被自动切走。 */
  function tick() {
    if (dragging || document.hidden || !visible) return;
    if (justDragged) return;
    next();
  }
  function startAuto() {
    if (reduceMotion || autoTimer || autoKick) return;
    autoTimer = setInterval(tick, AUTO_MS);
  }
  function stopAuto() {
    if (autoTimer) { clearInterval(autoTimer); autoTimer = 0; }
    if (autoKick) { clearTimeout(autoKick); autoKick = 0; }
  }
  function restartAuto() {
    stopAuto();
    if (reduceMotion) return;
    autoKick = setTimeout(() => { autoKick = 0; startAuto(); }, 600);
  }

  // 页面从后台回来 / 轮播重新滚回视口时，确保计时器在跑
  document.addEventListener('visibilitychange', () => { if (!document.hidden) startAuto(); });

  if ('IntersectionObserver' in window) {
    new IntersectionObserver((entries) => {
      visible = entries[0].isIntersecting;
      if (visible) startAuto();
    }, { threshold: 0.15 }).observe(stage);
  }

  /* ---------- 尺寸变化重新排版 ---------- */
  let rT = 0;
  window.addEventListener('resize', () => {
    cancelAnimationFrame(rT);
    rT = requestAnimationFrame(layout);
  });
  if ('ResizeObserver' in window) new ResizeObserver(() => layout()).observe(stage);
  window.addEventListener('load', layout);

  layout();
  startAuto();
})();
