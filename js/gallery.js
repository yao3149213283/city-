/* ==========================================================================
   gallery.js —— 宫阙合集：分类筛选 + 灯箱大图
   卡片信息直接读 DOM 上的 data-* 属性，改文案只需改 gallery.html。
   ========================================================================== */
(function () {
  'use strict';

  const grid = document.getElementById('galleryGrid');
  if (!grid) return;
  const cards = Array.from(grid.querySelectorAll('.g-card'));
  const filterBtns = Array.from(document.querySelectorAll('.g-filter button'));

  /* ---------- 1. 分类筛选 ---------- */
  let filter = 'all';
  function applyFilter(key, animate) {
    filter = key;
    filterBtns.forEach((b) => {
      const on = b.dataset.filter === key;
      b.classList.toggle('is-active', on);
      b.setAttribute('aria-pressed', String(on));
    });
    let shown = 0;
    cards.forEach((card) => {
      const match = key === 'all' || card.dataset.cat === key;
      card.classList.toggle('is-hide', !match);
      card.classList.remove('pop');
      if (match && animate) {
        // 触发逐张入场动画
        void card.offsetWidth;
        card.style.setProperty('--d', (shown * 0.05).toFixed(2) + 's');
        card.classList.add('pop');
        shown++;
      }
    });
  }
  filterBtns.forEach((b) => b.addEventListener('click', () => applyFilter(b.dataset.filter, true)));

  /* ---------- 2. 灯箱 ---------- */
  const lb = document.getElementById('lightbox');
  const lbImg = document.getElementById('lbImg');
  const lbMedia = document.getElementById('lbMedia');
  const lbMeta = document.getElementById('lbMeta');
  const lbTitle = document.getElementById('lbTitle');
  const lbDesc = document.getElementById('lbDesc');
  const lbTags = document.getElementById('lbTags');
  const lbNum = document.getElementById('lbNum');
  const lbTotal = document.getElementById('lbTotal');
  let currentCard = null;
  let lastFocus = null;

  function visibleCards() { return cards.filter((c) => !c.classList.contains('is-hide')); }

  function render(card) {
    const list = visibleCards();
    const i = list.indexOf(card);
    currentCard = card;
    lbMedia.dataset.file = (card.dataset.img || '').split('/').pop();
    lbMedia.classList.remove('is-missing');
    lbImg.onerror = () => lbMedia.classList.add('is-missing');
    lbImg.src = card.dataset.img;
    lbImg.alt = card.dataset.title;
    if (lbImg.complete && !lbImg.naturalWidth) lbMedia.classList.add('is-missing');
    lbMeta.textContent = card.dataset.meta || '';
    lbTitle.textContent = card.dataset.title || '';
    lbDesc.textContent = card.dataset.desc || '';
    lbTags.innerHTML = (card.dataset.tags || '').split(',').filter(Boolean).map((t) => `<span class="chip">${t.trim()}</span>`).join('');
    lbNum.textContent = String(i + 1).padStart(2, '0');
    lbTotal.textContent = String(list.length).padStart(2, '0');
    const inner = lb.querySelector('.lb-inner');
    if (inner && inner.animate) {
      inner.animate([{ opacity: 0.55, transform: 'scale(.985)' }, { opacity: 1, transform: 'none' }], { duration: 300, easing: 'ease-out' });
    }
  }

  function openLb(card) {
    lastFocus = document.activeElement;
    render(card);
    lb.classList.add('open');
    lb.setAttribute('aria-hidden', 'false');
    document.body.classList.add('panel-open');
    setTimeout(() => document.getElementById('lbClose').focus({ preventScroll: true }), 60);
  }
  function closeLb() {
    lb.classList.remove('open');
    lb.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('panel-open');
    if (lastFocus && typeof lastFocus.focus === 'function') lastFocus.focus({ preventScroll: true });
  }
  function step(dir) {
    const list = visibleCards();
    if (!list.length) return;
    const i = list.indexOf(currentCard);
    render(list[(i + dir + list.length) % list.length]);
  }

  cards.forEach((card) => card.addEventListener('click', () => openLb(card)));
  document.getElementById('lbClose').addEventListener('click', closeLb);
  document.getElementById('lbPrev').addEventListener('click', () => step(-1));
  document.getElementById('lbNext').addEventListener('click', () => step(1));
  lb.addEventListener('click', (e) => { if (e.target === lb) closeLb(); });
  document.addEventListener('keydown', (e) => {
    if (!lb.classList.contains('open')) return;
    if (e.key === 'Escape') closeLb();
    else if (e.key === 'ArrowLeft') step(-1);
    else if (e.key === 'ArrowRight') step(1);
  });

  applyFilter('all', false);

  /* ---------- 3. 支持外链直达：gallery.html#shuaifu 自动打开对应灯箱 ---------- */
  function openFromHash() {
    const id = decodeURIComponent((location.hash || '').replace('#', ''));
    if (!id) return;
    const card = cards.find((c) => c.id === id || c.dataset.id === id);
    if (card) setTimeout(() => openLb(card), 240);
  }
  window.addEventListener('hashchange', openFromHash);
  openFromHash();
})();
