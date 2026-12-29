/* ==========================================================================
   snow.js —— 全站落雪粒子（Canvas）
   四层：
   1) #snow-ambient  固定全屏的细雪，所有页面都有
   2) #snow-wall     可选：首页首屏「晚霞里的金色光尘」——更大、更慢、失焦的暖金光斑（比背景更快上浮，做前景视差）
   3) #snow-cursor   鼠标跟随：光标划过的地方撒下一串小雪花，边飘边融（仅桌面鼠标，自动创建画布）
   4) #snow-pointer  雪花形鼠标指针：系统指针隐藏，改由一张实拍雪晶图跟随鼠标（仅桌面）
   细节：远处雪用离屏径向渐变贴图，鼠标尾迹与指针用照片级雪晶贴图；
        页面隐藏时自动暂停；尊重 prefers-reduced-motion；右上角 ❄ 按钮可整体开关落雪效果
        （指针本身不受开关影响，始终显示）。
   ========================================================================== */
(function () {
  'use strict';

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const STORE_KEY = 'sj_snow';
  let savedPref = 'on';
  try { savedPref = localStorage.getItem(STORE_KEY) || 'on'; } catch (e) { /* 隐私模式下可能不可用 */ }
  let enabled = savedPref !== 'off';
  const scenes = [];

  /* 生成一张柔和的粒子贴图（默认白色雪花；可传 rgb 做暖金色光尘，边缘虚化） */
  function makeSprite(size, blur, rgb) {
    const col = rgb || '255,255,255';
    const c = document.createElement('canvas');
    c.width = c.height = size;
    const g = c.getContext('2d');
    const r = size / 2;
    const grad = g.createRadialGradient(r, r, 0, r, r, r);
    const inner = Math.max(0, 0.42 - blur * 0.12);
    grad.addColorStop(0, 'rgba(' + col + ',1)');
    grad.addColorStop(inner, 'rgba(' + col + ',.92)');
    grad.addColorStop(0.72, 'rgba(' + col + ',.32)');
    grad.addColorStop(1, 'rgba(' + col + ',0)');
    g.fillStyle = grad;
    g.beginPath();
    g.arc(r, r, r, 0, Math.PI * 2);
    g.fill();
    return c;
  }

  /* 一个雪景：canvas + 粒子数组 + resize/绘制逻辑 */
  function createScene(canvas, opts) {
    const ctx = canvas.getContext('2d');
    const sprite = makeSprite(64, opts.blur || 0, opts.rgb);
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

  /* ---------- 3) 鼠标跟随的雪花 ----------
     光标划过 -> 沿轨迹撒下小雪花：受轻微重力下落、左右飘、约 0.9~1.7s 内淡出融化。
     仅在有“真鼠标”（any-pointer: fine）的设备启用：桌面、触屏笔记本均可；纯触屏手机/平板不创建画布。
     按下鼠标会在光标处爆一小团雪花；雪花总数封顶 150 片。 */
  function initCursorSnow() {
    if (reduceMotion) return;
    // 用 any-pointer: fine 而不是 pointer: fine —— 带触摸屏的笔记本 / 二合一，主指针可能被报成 touch，
    // 但 any-pointer 仍能识别出鼠标；纯手机 / 平板没有 fine 指针，直接不创建画布。真正区分鼠标靠 pointerType。
    if (!window.matchMedia || !window.matchMedia('(any-pointer: fine)').matches) return;

    const canvas = document.createElement('canvas');
    canvas.id = 'snow-cursor';
    canvas.setAttribute('aria-hidden', 'true');
    document.body.appendChild(canvas);
    const ctx = canvas.getContext('2d');
    const sprite = makeSprite(64, 0.4);
    // 尾迹也用那张实拍雪晶：加载完成后改用雪晶贴图，加载前仍是柔和白点
    const crystal = new Image();
    let crystalOn = false;
    crystal.onload = () => { crystalOn = true; };
    crystal.src = 'assets/img/cursor-snow.png';

    let w = 0, h = 0, dpr = 1;
    let raf = 0, last = 0;
    let flakes = [];
    let px = null, py = null;        // 上一个鼠标位置：用来给快速移动补轨迹
    const MAX = 150;
    const rand = (a, b) => a + Math.random() * (b - a);

    function resize() {
      w = window.innerWidth; h = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function spawn(x, y, power) {
      if (flakes.length >= MAX) flakes.shift();
      const ang = Math.random() * Math.PI * 2;
      const dist = rand(0, 11 + (power || 0) * 4);
      flakes.push({
        x: x + Math.cos(ang) * dist,
        y: y + Math.sin(ang) * dist,
        vx: rand(-0.5, 0.5) + (power ? rand(-0.22, 0.22) * power : 0),
        vy: rand(0.1, 0.5) + (power ? rand(0, 0.22) * power : 0),
        r: rand(0.95, 2.6),
        a: rand(0.5, 0.95),
        age: 0,
        life: rand(900, 1700),
        sway: Math.random() * Math.PI * 2,
        swaySpd: rand(0.05, 0.12),
        swayAmp: rand(0.22, 0.85),
        tw: rand(0.8, 1.6),
        rot: Math.random() * Math.PI * 2,
        spin: rand(-0.012, 0.012)
      });
    }

    function wake() {
      if (raf || !enabled || reduceMotion || document.hidden) return;
      last = 0;
      raf = requestAnimationFrame(draw);
    }

    function draw(t) {
      raf = 0;
      if (!enabled || reduceMotion) { ctx.clearRect(0, 0, w, h); return; }
      if (document.hidden) return;
      const dt = last ? Math.min(48, t - last) / 16.67 : 1;   // 归一化到 60fps 的步长
      last = t;
      ctx.clearRect(0, 0, w, h);
      for (let i = flakes.length - 1; i >= 0; i--) {
        const f = flakes[i];
        f.age += dt * 16.67;
        if (f.age >= f.life) { flakes.splice(i, 1); continue; }
        const k = f.age / f.life;                 // 0 → 1 生命进度
        f.sway += f.swaySpd * dt;
        f.vy += 0.012 * dt;                       // 越落越快一点
        f.x += (f.vx + Math.sin(f.sway) * f.swayAmp) * dt;
        f.y += f.vy * dt;
        // 前 15% 淡入、后 45% 淡出；末尾略微缩小，像融化
        const fade = k < 0.15 ? k / 0.15 : (k > 0.55 ? Math.max(0, 1 - (k - 0.55) / 0.45) : 1);
        const grow = k < 0.15 ? 0.6 + 0.4 * (k / 0.15) : 1;
        const shrink = k > 0.75 ? Math.max(0, 1 - (k - 0.75) * 1.6) : 1;
        const rad = f.r * 3.4 * grow * shrink;
        if (rad <= 0.15) continue;
        const tw = 0.85 + 0.15 * Math.sin(f.sway * f.tw);
        ctx.globalAlpha = Math.max(0, Math.min(1, f.a * fade * tw));
        if (crystalOn) {
          // 尾迹雪晶：边飘边缓缓自转
          f.rot += f.spin * dt;
          ctx.save();
          ctx.translate(f.x, f.y);
          ctx.rotate(f.rot);
          ctx.drawImage(crystal, -rad, -rad, rad * 2, rad * 2);
          ctx.restore();
        } else {
          ctx.drawImage(sprite, f.x - rad, f.y - rad, rad * 2, rad * 2);
        }
      }
      ctx.globalAlpha = 1;
      if (flakes.length) raf = requestAnimationFrame(draw);
      else { ctx.clearRect(0, 0, w, h); last = 0; }
    }

    // 鼠标划过：沿上一点到当前点的连线补撒，快速划过也留下连贯的“雪花尾迹”
    window.addEventListener('pointermove', (e) => {
      if (e.pointerType === 'touch') { px = null; return; }
      if (!enabled) return;
      const x = e.clientX, y = e.clientY;
      if (px === null) {
        for (let i = 0; i < 3; i++) spawn(x, y, 0.6);
      } else {
        const dx = x - px, dy = y - py;
        const dist = Math.hypot(dx, dy);
        px = x; py = y;
        if (dist < 2) return;
        const steps = Math.min(7, Math.max(1, Math.round(dist / 22)));
        const power = Math.min(2.2, dist / 60);
        for (let i = 1; i <= steps; i++) {
          const sx = px - dx + (dx * i) / steps, sy = py - dy + (dy * i) / steps;
          spawn(sx, sy, power);
          if (Math.random() < 0.6) spawn(sx, sy, power);   // 每个点多撒一片，轨迹更密
        }
      }
      px = x; py = y;
      wake();
    }, { passive: true });

    // 按下鼠标：在光标处爆一小团雪花
    window.addEventListener('pointerdown', (e) => {
      if (e.pointerType === 'touch' || !enabled) return;
      for (let i = 0; i < 12; i++) spawn(e.clientX, e.clientY, 1.6);
      wake();
    }, { passive: true });

    // 鼠标离开窗口 / 窗口失焦：断开轨迹，避免下次从旧位置拉出一条长线
    document.addEventListener('mouseleave', () => { px = null; py = null; });
    window.addEventListener('blur', () => { px = null; py = null; });
    window.addEventListener('resize', resize);

    resize();
    scenes.push({
      resize,
      start() { wake(); },
      stop() {
        if (raf) cancelAnimationFrame(raf);
        raf = 0; last = 0; flakes.length = 0; px = null; py = null;
        ctx.clearRect(0, 0, w, h);
      }
    });
  }

  /* ---------- 4) 雪花形鼠标指针（桌面端） ----------
     把系统箭头换成一片从实拍照片里抠出的照片级雪晶（assets/img/cursor-snow.png，128×128 透明 PNG）。
     - 用 DOM 图层而不是 CSS `cursor: url(...)`：Windows 浏览器只认 32×32 光标图，细节会糊；
       图层则可以拿到 40px 的清晰雪晶，并用 drop-shadow 加一圈深色晕边（亮雪景上也看得清）。
     - 图片加载成功后才给 <html> 加 has-snow-pointer 隐藏系统指针，失败则保持系统指针；
     - 触屏 / 触控笔不显示；鼠标离开窗口、窗口失焦时淡出；
     - 不受 ❄ 落雪开关影响（它是指针，不是特效）。 */
  function initSnowPointer() {
    if (!window.matchMedia || !window.matchMedia('(any-pointer: fine)').matches) return;

    const el = document.createElement('div');
    el.id = 'snow-pointer';
    el.setAttribute('aria-hidden', 'true');
    const img = new Image();
    img.alt = '';
    img.draggable = false;
    img.decoding = 'async';
    el.appendChild(img);
    img.addEventListener('load', () => {
      document.documentElement.classList.add('has-snow-pointer');
      if (!el.parentNode && document.body) document.body.appendChild(el);
    }, { once: true });
    img.src = 'assets/img/cursor-snow.png';

    let shown = false;
    function move(x, y) {
      el.style.transform = 'translate3d(' + x + 'px,' + y + 'px,0)';
      if (!shown) {
        shown = true;
        el.classList.add('is-on');
        if (!el.parentNode && document.body) document.body.appendChild(el);
      }
    }
    function hide() {
      if (!shown) return;
      shown = false;
      el.classList.remove('is-on', 'is-down');
    }

    window.addEventListener('pointermove', (e) => {
      if (e.pointerType === 'touch') { hide(); return; }
      move(e.clientX, e.clientY);
    }, { passive: true });
    window.addEventListener('pointerdown', (e) => {
      if (e.pointerType === 'touch') return;
      move(e.clientX, e.clientY);
      el.classList.add('is-down');
    }, { passive: true });
    window.addEventListener('pointerup', () => el.classList.remove('is-down'), { passive: true });
    window.addEventListener('pointercancel', hide, { passive: true });
    document.addEventListener('mouseleave', hide);
    window.addEventListener('blur', hide);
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
      // 首屏晚霞里的金色光尘（wall 画布）：暖金色、半透明、更慢、更大，像镜头前的失焦金粉
      createScene(wall, {
        area: 9500, min: 9, max: 24,
        rMin: 2.4, rMax: 5.8, scale: 3.6, blur: 3,
        vMin: 0.26, vMax: 0.68, drift: 0.32, sway: 30,
        aMin: 0.12, aMax: 0.4, twinkle: true, rgb: '255, 214, 150'
      });
    }

    initSnowPointer();  // 雪花形鼠标指针（桌面端）
    initCursorSnow();   // 鼠标跟随雪花尾迹（桌面端）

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
