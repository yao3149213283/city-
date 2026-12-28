/* ==========================================================================
   snow.js —— 全站落雪粒子（Canvas）
   两层：
   1) #snow-ambient  固定全屏的细雪，所有页面都有
   2) #snow-wall     可选：页面存在该画布时叠加更大的失焦雪片（当前首页已随红墙移除）
   细节：雪花用离屏径向渐变贴图，性能好；页面隐藏时自动暂停；
        尊重 prefers-reduced-motion；右上角 ❄ 按钮可整体开关，写入 localStorage。
   ========================================================================== */
(function () {
  'use strict';

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const STORE_KEY = 'sj_snow';
  let savedPref = 'on';
  try { savedPref = localStorage.getItem(STORE_KEY) || 'on'; } catch (e) { /* 隐私模式下可能不可用 */ }
  let enabled = savedPref !== 'off';
  const scenes = [];

  /* 生成一张柔和的雪花贴图（白、边缘虚化） */
  function makeSprite(size, blur) {
    const c = document.createElement('canvas');
    c.width = c.height = size;
    const g = c.getContext('2d');
    const r = size / 2;
    const grad = g.createRadialGradient(r, r, 0, r, r, r);
    const inner = Math.max(0, 0.42 - blur * 0.12);
    grad.addColorStop(0, 'rgba(255,255,255,1)');
    grad.addColorStop(inner, 'rgba(255,255,255,.92)');
    grad.addColorStop(0.72, 'rgba(255,255,255,.32)');
    grad.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = grad;
    g.beginPath();
    g.arc(r, r, r, 0, Math.PI * 2);
    g.fill();
    return c;
  }

  /* 一个雪景：canvas + 粒子数组 + resize/绘制逻辑 */
  function createScene(canvas, opts) {
    const ctx = canvas.getContext('2d');
    const sprite = makeSprite(64, opts.blur || 0);
    let w = 0, h = 0, dpr = 1;
    let flakes = [];
    let raf = 0;
    let last = 0;

    function count() {
      const base = Math.round((w * h) / (opts.area || 16000));
      return Math.max(opts.min || 10, Math.min(opts.max || 120, base));
    }

    function resetFlake(f, initial) {
      f.x = Math.random() * w;
      f.y = initial ? Math.random() * h : -20 - Math.random() * 40;
      f.r = opts.rMin + Math.random() * (opts.rMax - opts.rMin);
      f.vy = opts.vMin + Math.random() * (opts.vMax - opts.vMin);
      f.vx = opts.drift * (Math.random() - 0.3);
      f.sway = Math.random() * Math.PI * 2;
      f.swaySpeed = 0.4 + Math.random() * 1.1;
      f.swayAmp = 8 + Math.random() * (opts.sway || 26);
      f.alpha = opts.aMin + Math.random() * (opts.aMax - opts.aMin);
      f.twinkle = 0.6 + Math.random() * 1.4;
      return f;
    }

    function resize() {
      const rect = canvas.getBoundingClientRect();
      w = Math.max(1, rect.width);
      h = Math.max(1, rect.height);
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const n = count();
      if (flakes.length < n) {
        while (flakes.length < n) flakes.push(resetFlake({}, true));
      } else {
        flakes.length = n;
      }
      if (!raf && enabled && !reduceMotion) draw(performance.now());
    }

    function draw(now) {
      raf = 0;
      if (!enabled || reduceMotion) { ctx.clearRect(0, 0, w, h); return; }
      const dt = Math.min(50, now - (last || now)) / 16.67; // 归一化到 60fps 的步长
      last = now;
      if (document.hidden) return;

      ctx.clearRect(0, 0, w, h);
      for (let i = 0; i < flakes.length; i++) {
        const f = flakes[i];
        f.sway += f.swaySpeed * dt * 0.02;
        f.y += f.vy * dt;
        f.x += (f.vx + Math.sin(f.sway) * f.swayAmp * 0.02) * dt;
        if (f.y - f.r > h + 10) resetFlake(f, false);
        if (f.x < -30) f.x = w + 20;
        if (f.x > w + 30) f.x = -20;

        const tw = opts.twinkle ? 0.72 + 0.28 * Math.sin(f.sway * f.twinkle) : 1;
        const radius = f.r * (opts.scale || 3.2);
        ctx.globalAlpha = Math.max(0, Math.min(1, f.alpha * tw));
        ctx.drawImage(sprite, f.x - radius, f.y - radius, radius * 2, radius * 2);
      }
      ctx.globalAlpha = 1;
      raf = requestAnimationFrame(draw);
    }

    function start() {
      if (raf || !enabled || reduceMotion || document.hidden) return;
      last = 0;
      raf = requestAnimationFrame(draw);
    }

    function stop() {
      if (raf) cancelAnimationFrame(raf);
      raf = 0;
      ctx.clearRect(0, 0, w, h);
    }

    const ro = ('ResizeObserver' in window) ? new ResizeObserver(resize) : null;
    if (ro) ro.observe(canvas);
    window.addEventListener('resize', resize);

    const scene = {
      resize, start, stop,
      on() { if (enabled) start(); },
      off() { stop(); }
    };
    scenes.push(scene);
    resize();
    return scene;
  }

  function init() {
    const ambient = document.getElementById('snow-ambient');
    if (ambient) {
      createScene(ambient, {
        area: 17000, min: 22, max: 100,
        rMin: 0.7, rMax: 2.0, scale: 3.1,
        vMin: 0.35, vMax: 1.2, drift: 0.5, sway: 22,
        aMin: 0.26, aMax: 0.74, twinkle: true
      });
    }

    const wall = document.getElementById('snow-wall');
    if (wall) {
      // 红墙上的大雪花：半透明、更慢、更大，像镜头前的失焦雪片
      createScene(wall, {
        area: 9500, min: 9, max: 24,
        rMin: 2.6, rMax: 6.2, scale: 3.6, blur: 3,
        vMin: 0.28, vMax: 0.72, drift: 0.32, sway: 30,
        aMin: 0.1, aMax: 0.34, twinkle: true
      });
    }

    if (enabled && !reduceMotion) scenes.forEach((s) => s.start());

    document.addEventListener('visibilitychange', () => {
      if (document.hidden) scenes.forEach((s) => s.stop());
      else if (enabled && !reduceMotion) scenes.forEach((s) => s.start());
    });
  }

  /* 对外：开关落雪，返回开关后的状态 */
  window.SJ = window.SJ || {};
  window.SJ.toggleSnow = function () {
    enabled = !enabled;
    try { localStorage.setItem(STORE_KEY, enabled ? 'on' : 'off'); } catch (e) { /* ignore */ }
    scenes.forEach((s) => (enabled ? s.start() : s.stop()));
    return enabled;
  };
  window.SJ.snowEnabled = () => enabled;

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
