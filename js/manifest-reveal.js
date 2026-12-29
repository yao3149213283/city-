/* ==========================================================================
   manifest-reveal.js —— 首页「共和国长子」宣言进场（Motion 驱动）
   借鉴 React Bits：
     · SplitText        标题逐字从字槽升起
     · BlurText         正文逐字由模糊到清晰
     · AnimatedContent  图片自下而上擦除展开 + 内部缓慢归位
     · CountUp          年份 1900 → 1956 计数
     · TiltedCard / SpotlightCard  指针倾角与跟随高光（进场之后）
   只触发一次；无 Motion / 减动效 / 无 IntersectionObserver 直接呈现终态。
   ========================================================================== */
(function () {
  'use strict';

  const root = document.getElementById('manifesto');
  if (!root) return;

  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const M = window.Motion;
  const canAnim = !reduce && M && typeof M.animate === 'function' && typeof M.stagger === 'function';

  if (!canAnim) {
    root.classList.add('mc-in');
    return;
  }

  const q = (sel) => root.querySelector(sel);
  const qa = (sel) => Array.from(root.querySelectorAll(sel));

  /* ---------- 1. 标题逐字拆分（保留「长子担当」的金色 span） ---------- */
  const title = q('.mc-title');
  if (title) {
    const lines = Array.from(title.children);
    const full = lines.map((l) => l.textContent).join('');
    lines.forEach((line) => {
      const text = line.textContent;
      line.textContent = '';
      line.classList.add('mc-line');
      line.setAttribute('aria-hidden', 'true');
      Array.from(text).forEach((ch) => {
        const box = document.createElement('span');
        box.className = 'mc-ch';
        const inner = document.createElement('span');
        inner.className = 'mc-ch-i';
        inner.textContent = ch;
        box.appendChild(inner);
        line.appendChild(box);
      });
    });
    title.setAttribute('aria-label', full);
  }

  /* ---------- 2. 正文逐字拆分（保留 <strong>，标点跟随前字避免孤行） ---------- */
  const lead = q('.mc-lead');
  if (lead) {
    const CLOSING = '，。；：、！？）》”’…—·';
    const OPENING = '（《“‘';
    const walker = document.createTreeWalker(lead, NodeFilter.SHOW_TEXT, null);
    const nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    nodes.forEach((node) => {
      const text = node.nodeValue || '';
      if (!text.trim()) return;
      const frag = document.createDocumentFragment();
      let buf = '';
      const flush = () => {
        if (!buf) return;
        const span = document.createElement('span');
        span.className = 'mc-w';
        span.textContent = buf;
        frag.appendChild(span);
        buf = '';
      };
      Array.from(text).forEach((ch) => {
        if (/\s/.test(ch)) { flush(); frag.appendChild(document.createTextNode(ch)); return; }
        if (CLOSING.indexOf(ch) > -1) { buf += ch; flush(); return; }
        if (OPENING.indexOf(ch) > -1) { flush(); buf = ch; return; }
        flush();
        buf = ch;
      });
      flush();
      if (node.parentNode) node.parentNode.replaceChild(frag, node);
    });
  }

  /* ---------- 3. 进入「已就绪、未进场」状态，等滚动到视口再播 ---------- */
  root.classList.add('mc-armed');

  const eyebrow = q('.mc-copy > .eyebrow');
  const chars = qa('.mc-ch-i');
  const words = qa('.mc-w');
  const chips = qa('.manifest-points .chip');
  const seal = q('.manifest-sign .seal');
  const signP = q('.manifest-sign p');
  const frame = q('.mf-frame');
  const media = q('.mf-frame .media');
  const yearEl = q('.mf-year');
  const yearEnd = yearEl ? parseInt(yearEl.dataset.year || '1956', 10) : 1956;
  const gears = qa('.mf-gear');
  const caps = qa('.mf-cap span');

  if (yearEl) yearEl.textContent = '1900';

  const EASE = [0.16, 1, 0.3, 1]; // expo-out，与首页开场一致
  let played = false;

  function play() {
    if (played) return;
    played = true;

    const anims = [];
    const push = (a) => { if (a) anims.push(a); };

    // 题头：左侧滑入 + 去模糊
    if (eyebrow) {
      push(M.animate(eyebrow, {
        opacity: [0, 1], x: [-18, 0], filter: ['blur(5px)', 'blur(0px)']
      }, { duration: 0.75, ease: EASE }));
    }

    // 标题：逐字从字槽升起，带一点点倾斜回正
    if (chars.length) {
      push(M.animate(chars, {
        opacity: [0, 1], y: ['118%', '0%'], rotate: [3, 0]
      }, { duration: 0.95, ease: EASE, delay: M.stagger(0.055, { startDelay: 0.12 }) }));
    }

    // 正文：逐字由模糊到清晰（整段约 150 字，stagger 控制总时长）
    if (words.length) {
      push(M.animate(words, {
        opacity: [0, 1], y: [10, 0], filter: ['blur(7px)', 'blur(0px)']
      }, { duration: 0.55, ease: EASE, delay: M.stagger(0.0055, { startDelay: 0.58 }) }));
    }

    // 图片：自下而上擦除展开，内部从 1.22 缓慢归位
    if (frame) {
      push(M.animate(frame, {
        clipPath: ['inset(100% 0% 0% 0% round 22px)', 'inset(0% 0% 0% 0% round 22px)']
      }, { duration: 1.15, ease: EASE, delay: 0.48 }));
    }
    if (media) {
      push(M.animate(media, {
        opacity: [0, 1], scale: [1.22, 1], y: ['3%', '0%']
      }, { duration: 1.35, ease: EASE, delay: 0.48 }));
    }

    // 年份：1900 → 1956 计数 + 由右上方落位
    if (yearEl) {
      push(M.animate(yearEl, {
        opacity: [0, 1], x: [24, 0], y: [-22, 0], filter: ['blur(10px)', 'blur(0px)']
      }, { duration: 0.95, ease: EASE, delay: 0.85 }));
      push(M.animate(1900, yearEnd, {
        duration: 1.15, delay: 0.85, ease: EASE,
        onUpdate: (v) => { yearEl.textContent = String(Math.round(v)); }
      }));
    }

    // 齿轮：轻微弹入（旋转由 CSS 的 rotate 关键帧持续进行，互不冲突）
    if (gears.length) {
      push(M.animate(gears, {
        opacity: [0, 1], y: [18, 0], scale: [0.45, 1]
      }, {
        type: 'spring', stiffness: 260, damping: 20, mass: 0.7,
        delay: M.stagger(0.08, { startDelay: 0.72 })
      }));
    }

    // 标签：弹簧弹出
    if (chips.length) {
      push(M.animate(chips, {
        opacity: [0, 1], y: [20, 0], scale: [0.86, 1]
      }, {
        type: 'spring', stiffness: 380, damping: 22, mass: 0.6,
        delay: M.stagger(0.065, { startDelay: 0.98 })
      }));
    }

    // 图注：逐项浮现
    if (caps.length) {
      push(M.animate(caps, {
        opacity: [0, 1], y: [12, 0], filter: ['blur(4px)', 'blur(0px)']
      }, { duration: 0.65, ease: EASE, delay: M.stagger(0.09, { startDelay: 1.12 }) }));
    }

    // 朱印：盖下（弹簧回弹 + 归到 -4°）
    if (seal) {
      push(M.animate(seal, {
        opacity: [0, 1], scale: [0.35, 1], rotate: [-22, -4]
      }, {
        type: 'spring', stiffness: 320, damping: 14, mass: 0.65,
        delay: 1.24
      }));
    }

    // 落款文字
    if (signP) {
      push(M.animate(signP, {
        opacity: [0, 1], y: [12, 0], filter: ['blur(5px)', 'blur(0px)']
      }, { duration: 0.7, ease: EASE, delay: 1.46 }));
    }

    // 收尾：加 .mc-in 撤掉初始隐藏规则，再清掉内联样式，把 transform 还给 CSS（朱印 -4°、悬停倾角等）
    const all = [eyebrow, ...chars, ...words, ...chips, seal, signP, frame, media, yearEl, ...gears, ...caps].filter(Boolean);
    let done = false;
    function finalize() {
      if (done) return;
      done = true;
      root.classList.add('mc-in');
      all.forEach((el) => {
        ['opacity', 'transform', 'filter', 'clip-path', 'translate', 'rotate', 'scale'].forEach((prop) => {
          el.style.removeProperty(prop);
        });
      });
    }
    const fallback = setTimeout(finalize, 4500);
    Promise.allSettled(anims.map((a) => a.finished)).then(() => {
      clearTimeout(fallback);
      finalize();
    });
  }

  if (!('IntersectionObserver' in window)) {
    root.classList.add('mc-in');
    return;
  }
  const io = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (en.isIntersecting) {
        io.unobserve(root);
        play();
      }
    });
  }, { threshold: 0.14, rootMargin: '0px 0px -8% 0px' });
  io.observe(root);

  /* ---------- 4. 进场之后：指针倾角 + 跟随高光（React Bits TiltedCard / SpotlightCard 思路） ---------- */
  const figure = q('.mc-figure');
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  if (figure && finePointer) {
    figure.addEventListener('pointermove', (e) => {
      const r = figure.getBoundingClientRect();
      const mx = Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width) * 2 - 1));
      const my = Math.max(-1, Math.min(1, ((e.clientY - r.top) / r.height) * 2 - 1));
      figure.style.setProperty('--mx', mx.toFixed(3));
      figure.style.setProperty('--my', my.toFixed(3));
      figure.style.setProperty('--glare', '1');
    });
    figure.addEventListener('pointerleave', () => {
      figure.style.setProperty('--mx', '0');
      figure.style.setProperty('--my', '0');
      figure.style.setProperty('--glare', '0');
    });
  }
})();
