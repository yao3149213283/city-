/* ==========================================================================
   hero-collage.js —— 首页「整屏收缩成卡片」滚动转场（Collage Shrink Hero）
   参考 sereinwealth.com 的滚动编排，纯本地实现（无外部依赖，离线可用）：
     1) 外框 .collage-hero 钉住约 2.6 屏，内部整屏首屏画面作为「取景框」平滑收缩成
        55vw × 40vh 圆角卡片（缓动 out-cubic，带阻尼跟随，松手后余势收尾）；
     2) 文案层 .collage-hero__viewportlock 保持 100vw × 100svh 屏幕固定，只被收缩的框裁切，
        文字不回流，并随收缩进度快速淡出；背景照片则跟着框一起缩成卡片；
     3) 画面背后是暖褐 editorial 底幕 + 大号宋体引言，随收缩浮现（不随镜头拉远缩放）；
        相机 .collage-hero__plane 从 1.22 拉回 1，八张卫星照片按景深错峰从屏幕四周之外滑入渐显；
     4) 卡片停驻片刻后与卫星图 1:1 随滚动上移退场，露出「长子宣言」；
     5) 指针视差与标题浮动 / 金晕呼吸仍由 js/hero-sky.js + Motion 负责；
     6) prefers-reduced-motion / 窄屏 / 无 JS：退回普通一屏首屏 + 正文自然上滚，
        不钉住、不收缩，内容全部可读。
   ========================================================================== */
(function () {
  'use strict';

  var root = document.querySelector('.collage-hero');
  if (!root) return;

  var sticky = root.querySelector('.collage-hero__sticky');
  var frame = root.querySelector('.hero-cover');
  var viewportLock = root.querySelector('.collage-hero__viewportlock');
  var proxy = root.querySelector('.collage-hero__endproxy');
  var plane = root.querySelector('.collage-hero__plane');
  var satHost = root.querySelector('.collage-hero__satellites');
  var sats = root.querySelectorAll('.collage-hero__sat');
  var btn = root.querySelector('.collage-hero__btn');
  var backdropContent = root.querySelector('.collage-hero__backdrop-content');
  if (!sticky || !frame || !proxy) return;

  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var EASES = {
    linear: function (t) { return t; },
    out: function (t) { return 1 - Math.pow(1 - t, 3); },
    'in-out': function (t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
  };

  function num(attr, fallback) {
    var v = parseFloat(root.getAttribute(attr));
    return isNaN(v) ? fallback : v;
  }
  function clamp01(v) { return v < 0 ? 0 : (v > 1 ? 1 : v); }

  var ease = EASES[root.getAttribute('data-ease')] || EASES.out;
  var shrinkS = Math.max(0.35, num('data-shrink', 0.72));
  var holdS = Math.max(0, num('data-hold', 0.04));
  var releaseS = Math.max(0.4, num('data-release', 0.85));
  var headS = Math.max(0, num('data-head', 0.1));
  var arriveS = Math.max(0, num('data-arrive', 0.72));
  var zoom = Math.max(1, Math.min(2, num('data-zoom', 1.22)));
  var satStrength = Math.max(0, num('data-satpar', 120));

  var FAN = [0.7, 1.05, 0.85, 1.15, 0.75, 0.95, 0.8, 1.1];
  var depths = [], satRates = [], satDirs = [], satRestY = [], satH = [], satTravel = [], satSpeed = [];
  var satEnter = []; // 每张照片在屏幕外的起始偏移（沿最近边缘推出）
  for (var i = 0; i < sats.length; i++) {
    var d = parseFloat(sats[i].getAttribute('data-depth')) || 1;
    depths.push(d);
    satRates.push(d * FAN[i % FAN.length]);
    satDirs.push({ x: 0, y: -1 });
    satRestY.push(0);
    satH.push(0);
    satTravel.push(0);
    satSpeed.push(1);
    satEnter.push({ x: 0, y: -600 });
  }

  var vw = 0, vh = 0, tW = 0, tH = 0, tX = 0, tY = 0;
  var shrinkPx = 0, arrivePx = 0, holdPx = 0, exitPx = 0, trackPx = 0, cardTravel = 0;
  var satOn = false, top = 0, lead = 0;

  function measure() {
    vw = sticky.clientWidth;
    vh = sticky.clientHeight;
    if (!vw || !vh) return;

    var pRect = proxy.getBoundingClientRect();
    var sRect = sticky.getBoundingClientRect();
    var pcx = pRect.left + (pRect.width || vw * 0.55) / 2;
    var pcy = pRect.top + (pRect.height || vh * 0.4) / 2;
    tW = pRect.width || vw * 0.55;
    tH = pRect.height || vh * 0.4;
    var maxW = vw * 0.9, maxH = vh * 0.85;
    if (tW > maxW || tH > maxH) {
      var k = Math.min(maxW / tW, maxH / tH);
      tW *= k; tH *= k;
    }
    tX = pcx - (sRect.left + vw / 2);
    tY = pcy - (sRect.top + vh / 2);

    satOn = !!satHost && 'none' !== window.getComputedStyle(satHost).display;
    for (var j = 0; satOn && j < sats.length; j++) {
      var cs = window.getComputedStyle(sats[j]);
      var satW = sats[j].offsetWidth || 0;
      satH[j] = sats[j].offsetHeight || 0;
      var cx = (parseFloat(cs.left) || vw / 2) + satW / 2;
      var cy = (parseFloat(cs.top) || vh / 2) + satH[j] / 2;
      var rx = cx - vw / 2;
      var ry = cy - vh / 2;
      var len = Math.sqrt(rx * rx + ry * ry);
      var ux = len > 1 ? rx / len : 0;
      var uy = len > 1 ? ry / len : -1;
      satDirs[j] = { x: ux, y: uy };
      satRestY[j] = ry;
      satTravel[j] = vh / 2 + satRestY[j] + satH[j] / 2 + 40;
      satSpeed[j] = Math.min(1.25, Math.max(0.45, satRates[j]));

      // 沿落位方向把照片推到视口之外：任一轴完全出界即不可见，取两轴所需距离的较小值
      // 让每张图从离自己最近的屏幕边缘滑入，而不是在原地凭空淡入
      var pad = 36;
      var needX = Infinity, needY = Infinity;
      if (ux > 0.001) needX = (vw - cx + satW / 2 + pad) / ux;
      else if (ux < -0.001) needX = (cx + satW / 2 + pad) / -ux;
      if (uy > 0.001) needY = (vh - cy + satH[j] / 2 + pad) / uy;
      else if (uy < -0.001) needY = (cy + satH[j] / 2 + pad) / -uy;
      var enterDist = Math.min(needX, needY);
      if (!isFinite(enterDist) || enterDist < 120) enterDist = Math.max(vw, vh) * 0.6;
      satEnter[j] = { x: ux * enterDist, y: uy * enterDist };
    }

    shrinkPx = shrinkS * vh;
    arrivePx = Math.min(arriveS * vh, shrinkPx * 0.35);
    holdPx = holdS * vh;
    exitPx = releaseS * vh;
    trackPx = shrinkPx + holdPx + exitPx;
    cardTravel = vh / 2 + tY + tH / 2 + 40;

    var r = root.getBoundingClientRect();
    top = r.top + (window.scrollY || window.pageYOffset);
    lead = top < 0 ? -top : 0;
    root.style.height = Math.round(trackPx + vh + lead) + 'px';
  }

  function apply(d) {
    d = Math.max(0, d - lead);
    var p1 = ease(clamp01(d / shrinkPx));
    var exitD = Math.max(0, d - shrinkPx - holdPx);
    var cardOut = Math.min(cardTravel, exitD);

    var w = vw + (tW - vw) * p1;
    var h = vh + (tH - vh) * p1;
    var x = tX * p1;
    var y = tY * p1 - cardOut;

    frame.style.width = w.toFixed(1) + 'px';
    frame.style.height = h.toFixed(1) + 'px';
    frame.style.transform = 'translate(-50%, -50%) translate(' + x.toFixed(1) + 'px, ' + y.toFixed(1) + 'px) translateZ(0)';

    // 文案层保持 100vw × 100svh 屏幕固定，只被收缩的框裁切，不产生回流
    if (viewportLock) {
      var frameLeft = (vw - w) / 2 + x;
      var frameTopShrink = (vh - h) / 2 + tY * p1;
      viewportLock.style.width = vw + 'px';
      viewportLock.style.height = vh + 'px';
      viewportLock.style.transform = 'translate(' + (-frameLeft).toFixed(1) + 'px, ' + (-frameTopShrink).toFixed(1) + 'px)';
    }

    root.style.setProperty('--clg-p', p1.toFixed(4));
    root.style.setProperty('--clg-exit', clamp01(exitD / vh).toFixed(4));
    frame.style.setProperty('--cover-p', p1.toFixed(4));
    root.classList.toggle('is-shrinking', p1 > 0.0005 && (window.scrollY || window.pageYOffset) > 0);
    root.classList.toggle('is-exiting', exitD > 0);

    if (btn) {
      var bt = clamp01((p1 - 0.7) / 0.3);
      btn.style.opacity = (1 - Math.pow(1 - bt, 3)).toFixed(3);
      btn.style.pointerEvents = bt > 0.5 ? 'auto' : 'none';
    }
    if (plane) {
      plane.style.transform = 1 === zoom ? '' : 'scale(' + (zoom + (1 - zoom) * p1).toFixed(4) + ')';
    }
    if (backdropContent) {
      backdropContent.style.setProperty('--clg-exit-y', (-cardOut * 0.28).toFixed(1) + 'px');
    }

    var arriveSpan = Math.max(1, shrinkPx - arrivePx);
    var pj = trackPx ? clamp01(d / trackPx) : 0;
    for (var j = 0; satOn && j < sats.length; j++) {
      // 照片按序号错峰退场，避免中途出现大片空白
      var satD = Math.max(0, exitD - headS * vh - j * 0.018 * vh);
      var stagger = sats.length > 1 ? (j / (sats.length - 1)) * 0.35 : 0;
      // 从屏幕四周之外滑入：位置先走、透明度稍滞后，形成「从边缘渐出」而非原地淡入
      var a = clamp01((d - arrivePx - stagger * arriveSpan) / (arriveSpan * 0.65));
      var aE = 1 - Math.pow(1 - a, 3);
      var aO = clamp01((a - 0.1) / 0.9);
      var aOe = aO * aO * (3 - 2 * aO);
      var enterX = satEnter[j].x * (1 - aE);
      var enterY = satEnter[j].y * (1 - aE);
      var drift = pj * satStrength * satRates[j];
      var ride = Math.min(satTravel[j], satD * satSpeed[j]);
      sats[j].style.opacity = aOe.toFixed(3);
      sats[j].style.transform = 'translate(-50%, -50%) translate(' +
        (enterX).toFixed(1) + 'px, ' +
        (enterY - drift - ride).toFixed(1) + 'px)';
    }
  }

  /* 减少动态效果 / 手机竖屏与矮宽屏（与 css/home.css 的 767px、480px 断点一致）：
     不钉住、不收缩，退回普通一屏首屏 + 正文自然上滚（同时避免 JS 内联宽高 / transform 跟 CSS 回退打架） */
  var narrow = window.matchMedia && window.matchMedia('(max-width: 767px), (max-height: 480px)');
  if (reduce || (narrow && narrow.matches)) {
    root.classList.add('is-static');
    root.style.height = '';
    return;
  }

  root.classList.add('is-armed');
  measure();

  var dSmooth = Math.max(0, (window.scrollY || window.pageYOffset) - top);
  var ticking = false, lastTick = 0;

  function scrolled() {
    return Math.max(0, (window.scrollY || window.pageYOffset) - top);
  }
  function tick(t) {
    ticking = false;
    var target = scrolled();
    var dt = lastTick ? Math.min(64, t - lastTick) : 16.7;
    lastTick = t;
    dSmooth += (target - dSmooth) * (1 - Math.exp(-dt / 70));
    if (Math.abs(target - dSmooth) < 0.5) {
      dSmooth = target;
      lastTick = 0;
      apply(target);
      return;
    }
    apply(dSmooth);
    request();
  }
  function request() {
    if (ticking) return;
    ticking = true;
    window.requestAnimationFrame(tick);
  }

  var lastW = window.innerWidth, lastH = window.innerHeight;
  window.addEventListener('resize', function () {
    if (window.innerWidth === lastW && Math.abs(window.innerHeight - lastH) < 160 &&
        window.matchMedia && window.matchMedia('(pointer: coarse)').matches) return;
    lastW = window.innerWidth; lastH = window.innerHeight;
    measure();
    apply(scrolled());
  }, { passive: true });
  window.addEventListener('scroll', request, { passive: true });

  function settle() {
    var r = root.getBoundingClientRect();
    var absoluteTop = r.top + (window.scrollY || window.pageYOffset);
    if (Math.abs(absoluteTop - top) > 1) {
      measure();
      apply(scrolled());
    }
  }
  if (document.readyState === 'complete') window.setTimeout(settle, 0);
  else window.addEventListener('load', settle, { once: true });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(settle);

  apply(dSmooth);
})();
