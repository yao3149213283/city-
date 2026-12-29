/* ==========================================================================
   intro.js —— 首页开场动画「盛京 · 启幕」的 Motion 时间线（Apple 式极简）
   画面与初始态在 css/intro.css（html.intro-motion 下的起点），本文件负责：
     1) 用 Motion 把微光、题头、大字「盛京」、金线、两行联句、朱印
        按顺序送入：小 bounce 的克制弹簧 + expo-out；
     2) 退场：整体轻微上移淡出，同时移除 html.intro-on 放行首屏文字；
     3) 任意时刻可跳过（点击 / 触摸 / 滚轮 / 按键）；
     4) 系统「减少动态效果」→ 静态定格约 2.2s 后淡出（?motion=1 强制完整动效）；
     5) Motion 运行时缺失 → 撤回 intro-motion，静态呈现约 3s 后淡出。
   降级：脚本未运行 / 报错时，CSS 的 introFailsafe 会在 4.6s 后自动淡出并放行点击。
   ========================================================================== */
(function () {
  'use strict';

  var root = document.documentElement;
  var intro = document.getElementById('intro');
  // 系统关闭动画效果时，head 内联脚本会在首次绘制前给 <html> 加 intro-calm（?motion=1 除外）
  var calm = root.classList.contains('intro-calm');

  if (!intro) { root.classList.remove('intro-on'); return; }

  var opened = false;
  var finished = false;
  var timers = [];
  function later(fn, ms) { var id = setTimeout(fn, ms); timers.push(id); return id; }
  function clearTimers() { while (timers.length) clearTimeout(timers.pop()); }

  /* ---------- 跳过 ---------- */
  function onPointerDown() { skip(); }
  function onTouchStart() { skip(); }
  function onWheel() { skip(); }
  // 只有会滚动页面 / 触发按钮的按键才拦默认行为；Tab、F5、Ctrl+R 等放行（顺手跳过）
  var BLOCK_KEYS = [' ', 'Spacebar', 'Enter', 'ArrowDown', 'ArrowUp', 'ArrowLeft', 'ArrowRight', 'PageDown', 'PageUp', 'Home', 'End'];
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
    root.classList.remove('intro-motion');
    if (intro.parentNode) intro.parentNode.removeChild(intro);
  }

  /* 退场：先放行首屏文字（移除 intro-on），再上移淡出，最后移除节点 */
  function open(skip) {
    if (opened) return;
    opened = true;
    clearTimers();
    unbind();
    root.classList.remove('intro-on');
    intro.classList.add('is-opening');

    // 静态降级版：不走 Motion 退场，直接整体淡出
    if (calm) {
      intro.classList.add('is-cut');
      later(finish, skip ? 220 : 480);
      return;
    }

    var M = window.Motion;
    var live = M && typeof M.animate === 'function' &&
      root.classList.contains('intro-motion') && intro.classList.contains('is-live');

    if (live) {
      var dur = skip ? 0.28 : 0.9;
      M.animate(intro, { opacity: 0, y: -12, scale: 1.015, filter: 'blur(4px)' },
        { duration: dur, ease: [0.4, 0, 1, 1] });
      later(finish, Math.round(dur * 1000) + 130);
      return;
    }

    // Motion 不可用时的回退：CSS 淡出
    intro.classList.add('is-cut');
    later(finish, 520);
  }

  function skip() { open(true); }

  /* ---------- 播放：Motion 时间线 ---------- */
  function play(M) {
    intro.classList.add('is-live');

    var i;
    // 极淡的暖光：缓缓亮起（Apple 式 expo-out）
    var glow = intro.querySelector('.intro__glow');
    if (glow) M.animate(glow, { opacity: 1, scale: 1 }, { duration: 1.7, ease: [0.16, 1, 0.3, 1] });

    // 题头
    var kicker = intro.querySelector('.intro__kicker');
    if (kicker) M.animate(kicker, { opacity: 1, y: 0 }, { delay: 0.12, duration: 0.7, ease: [0.16, 1, 0.3, 1] });

    // 大字「盛京」：逐字落定（SplitText 思路；bounce 很小，只留一点点弹性）
    var title = intro.querySelectorAll('.intro__tch');
    for (i = 0; i < title.length; i++) {
      M.animate(title[i], { opacity: 1, y: 0, scale: 1 },
        { delay: 0.28 + i * 0.12, type: 'spring', bounce: 0.1, visualDuration: 0.85 });
    }

    // 金线：自中心展开
    var rule = intro.querySelector('.intro__rule');
    if (rule) M.animate(rule, { scaleX: 1 }, { delay: 0.92, duration: 0.9, ease: [0.16, 1, 0.3, 1] });

    // 两行联句：逐行浮现（FadeContent 思路）
    var lines = intro.querySelectorAll('.intro__line');
    for (i = 0; i < lines.length; i++) {
      M.animate(lines[i], { opacity: 1, y: 0 }, { delay: 1.05 + i * 0.16, duration: 0.85, ease: [0.16, 1, 0.3, 1] });
    }

    // 朱印落款：唯一的一下轻弹
    var seal = intro.querySelector('.intro__seal');
    if (seal) {
      M.animate(seal, { opacity: 1, scale: [1.35, 1] },
        { delay: 1.62, type: 'spring', bounce: 0.22, visualDuration: 0.6 });
    }
  }

  /* ---------- 入口 ---------- */
  if (calm) {
    // 静态定格版：构图已完整呈现，停 2.2s 后淡出；期间仍可点击 / 按键跳过
    bind();
    later(function () { open(false); }, 2200);
    return;
  }

  var M = window.Motion;
  if (!M || typeof M.animate !== 'function') {
    // Motion 运行时没来：撤回动画起点，静态呈现，约 3s 后淡出
    root.classList.remove('intro-motion');
    bind();
    later(function () { open(false); }, 3000);
    return;
  }

  play(M);
  bind();
  // 时间线走完（约 2.75s）自动退场；跳过随时可用
  later(function () { open(false); }, 2750);
})();
