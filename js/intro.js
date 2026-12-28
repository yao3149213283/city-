/* ==========================================================================
   intro.js —— 首页开场动画「宫门启 · 盛京开城」的节奏控制
   画面与入场动画全部由 css/intro.css 完成（CSS 时间轴）：
     · 本文件只做四件事：
       1) 朱印「盛京」落定（animationend）后稍等片刻，给 .intro 加上 .is-opening：
          两扇宫门向两侧滑开；同时在此时移除 html.intro-on，让首屏文字的入场动画开始播放；
       2) 任意时刻允许跳过（点击 / 触摸 / 滚轮 / 任意按键），快速开门；
       3) 动画结束后移除开场节点、解锁滚动；
       4) 系统「减少动态效果」（html.intro-calm）时不跳过，改为静态定格约 2.2s 后淡出
          （地址加 ?motion=1 可强制完整动效）。
   降级：脚本未运行 / 报错时，CSS 的 introFailsafe 会在 3.9s 后自动淡出并放行点击。
   ========================================================================== */
(function () {
  'use strict';

  const root = document.documentElement;
  const intro = document.getElementById('intro');
  // 系统关闭动画效果时，head 内联脚本会在首次绘制前给 <html> 加 intro-calm（?motion=1 除外）
  const calm = root.classList.contains('intro-calm');

  if (!intro) { root.classList.remove('intro-on'); return; }

  let opened = false;
  let finished = false;
  const timers = [];
  const later = (fn, ms) => { const id = setTimeout(fn, ms); timers.push(id); return id; };
  function clearTimers() { while (timers.length) clearTimeout(timers.pop()); }

  /* ---------- 跳过 ---------- */
  function onPointerDown() { skip(); }
  function onTouchStart() { skip(); }
  function onWheel() { skip(); }
  // 只有会滚动页面 / 触发按钮的按键才拦默认行为；Tab、F5、Ctrl+R 等放行（顺手跳过）
  const BLOCK_KEYS = [' ', 'Spacebar', 'Enter', 'ArrowDown', 'ArrowUp', 'ArrowLeft', 'ArrowRight', 'PageDown', 'PageUp', 'Home', 'End'];
  function onKeyDown(e) {
    if (e.key !== 'Tab' && !e.ctrlKey && !e.metaKey && !e.altKey && BLOCK_KEYS.indexOf(e.key) !== -1) e.preventDefault();
    skip();
  }

  function bind() {
    window.addEventListener('pointerdown', onPointerDown, true);
    window.addEventListener('touchstart', onTouchStart, { capture: true, passive: true });
    window.addEventListener('wheel', onWheel, { capture: true, passive: true });
    window.addEventListener('keydown', onKeyDown, true);
  }
  function unbind() {
    window.removeEventListener('pointerdown', onPointerDown, true);
    window.removeEventListener('touchstart', onTouchStart, true);
    window.removeEventListener('wheel', onWheel, true);
    window.removeEventListener('keydown', onKeyDown, true);
  }

  /* ---------- 开始 / 结束 ---------- */
  function finish() {
    if (finished) return;
    finished = true;
    clearTimers();
    unbind();
    root.classList.remove('intro-on');
    if (intro.parentNode) intro.parentNode.removeChild(intro);
  }

  /* 开门：先解锁首屏文字动画（移除 intro-on），再播开门/淡出，最后移除节点 */
  function open(skip) {
    if (opened) return;
    opened = true;
    clearTimers();
    unbind();
    root.classList.remove('intro-on');

    // 静态降级版：不走开门动画，直接整体淡出
    if (calm) {
      intro.classList.add('is-cut');
      later(finish, skip ? 220 : 480);
      return;
    }

    // 正常版：门内淡出 + 两扇门对开（跳过时加速）
    intro.classList.add('is-opening');
    if (skip) intro.classList.add('is-skip');
    later(finish, skip ? 700 : 1150);
  }

  function skip() { open(true); }

  // 静态降级版：构图已完整呈现，停 2.2s 后淡出；期间仍可点击 / 按键跳过
  if (calm) {
    bind();
    later(function () { open(false); }, 2200);
    return;
  }

  // 朱印盖下（animationend）后再留 0.2s 余韵，然后开门；用动画结束做同步，避免 JS 启动慢导致抢拍
  const seal = intro.querySelector('.intro__seal');
  if (seal) {
    seal.addEventListener('animationend', function onSeal(e) {
      if (e.animationName !== 'introSeal') return;
      seal.removeEventListener('animationend', onSeal);
      if (!opened) later(function () { open(false); }, 200);
    });
  }
  // 兜底：若动画事件没来（例如样式未加载），2.9s 后也照常开门
  later(function () { open(false); }, 2900);

  bind();
})();
