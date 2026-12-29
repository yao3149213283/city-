/* ==========================================================================
   motion-buttons.js —— 全站按钮弹簧反馈（Motion Vanilla API）
   悬停：y 上浮；按压：scale 回弹。尊重「减少动态效果」与省流模式，
   Motion 运行时（js/vendor/motion.min.js）在空闲时按需加载。
   ========================================================================== */
(function () {
  'use strict';

  var SELECTOR = '.btn, .btn-primary-gold, .btn-secondary-gold';
  var here = document.currentScript && document.currentScript.src;
  var VENDOR = here ? here.replace(/[^/]+$/, '') + 'vendor/motion.min.js' : 'js/vendor/motion.min.js';

  /* 弹簧参数：庄重风格，回弹克制；按压释放时弹性稍明显 */
  var SPRING_LIFT = { type: 'spring', stiffness: 420, damping: 15, mass: 0.65 };
  var SPRING_REST = { type: 'spring', stiffness: 380, damping: 20, mass: 0.65 };
  var SPRING_PRESS = { type: 'spring', stiffness: 520, damping: 26, mass: 0.55 };
  var SPRING_RELEASE = { type: 'spring', stiffness: 380, damping: 9.5, mass: 0.55 };

  var booted = false;

  function blocked() {
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return true;
    var c = navigator.connection;
    return !!(c && (c.saveData || /(^|-)2g$/.test(c.effectiveType || '')));
  }

  function inert(el) {
    return el.disabled || el.getAttribute('aria-disabled') === 'true';
  }

  function bind(M, el) {
    M.hover(el, function () {
      if (inert(el)) return;
      M.animate(el, { y: -5 }, SPRING_LIFT);
      return function () {
        M.animate(el, { y: 0 }, SPRING_REST);
      };
    });

    M.press(el, function () {
      if (inert(el)) return;
      M.animate(el, { scale: 0.93 }, SPRING_PRESS);
      return function () {
        M.animate(el, { scale: 1 }, SPRING_RELEASE);
      };
    });
  }

  function init() {
    var M = window.Motion;
    if (!M || typeof M.animate !== 'function') return;
    var nodes = document.querySelectorAll(SELECTOR);
    if (!nodes.length) return;
    document.documentElement.classList.add('motion-btns');
    for (var i = 0; i < nodes.length; i++) bind(M, nodes[i]);
  }

  function boot() {
    if (booted || blocked()) return;
    booted = true;
    if (window.Motion) { init(); return; }
    var s = document.createElement('script');
    s.src = VENDOR;
    s.async = true;
    s.onload = init;
    document.head.appendChild(s);
  }

  function schedule() {
    if (window.requestIdleCallback) window.requestIdleCallback(boot, { timeout: 1600 });
    else window.setTimeout(boot, 600);
  }

  /* 空闲前若指针已落到按钮上，提前加载，避免第一次悬停没有反馈 */
  function eager(e) {
    var t = e.target;
    if (t && t.closest && t.closest(SELECTOR)) {
      document.removeEventListener('pointerover', eager, true);
      boot();
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', schedule, { once: true });
  } else {
    schedule();
  }
  document.addEventListener('pointerover', eager, true);
})();
