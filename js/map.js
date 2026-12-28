/* ==========================================================================
   map.js —— 沈阳地图：金色热点 + 右侧滑出面板
   热点与文案都在 SPOTS 里，改地点 / 改顺序 / 改坐标只动这一处。
   vx / vy 是 900 × 760 画布上的坐标，渲染时换算成百分比，自适应缩放。
   ========================================================================== */
(function () {
  'use strict';

  const canvas = document.getElementById('mapCanvas');
  const panel = document.getElementById('spotPanel');
  if (!canvas || !panel) return;

  const VW = 900, VH = 760;

  const SPOTS = [
    {
      id: 'gugong', short: '故宫', name: '沈阳故宫', district: '沈河区', cat: '世界文化遗产',
      vx: 452, vy: 328, side: 'top', img: 'assets/img/palace.jpg',
      desc: '清入关前的皇宫，大政殿八角重檐，十王亭分列左右。雪落在金瓦上，红墙压得更沉。',
      tags: ['大政殿', '十王亭', '1636']
    },
    {
      id: 'beiling', short: '北陵', name: '北陵 · 昭陵', district: '皇姑区', cat: '世界文化遗产',
      vx: 396, vy: 246, side: 'top', img: 'assets/img/beiling.jpg',
      desc: '皇太极的陵寝。神道两侧石象生披雪而立，古松成阵，走进去先静下来的是脚步。',
      tags: ['石象生', '古松', '皇太极']
    },
    {
      id: 'dongling', short: '东陵', name: '东陵 · 福陵', district: '浑南区', cat: '世界文化遗产',
      vx: 598, vy: 336, side: 'right', img: 'assets/img/dongling.jpg',
      desc: '努尔哈赤与孝慈高皇后的陵寝。一百零八磴石阶直上隆恩门，两侧松林密不透光。',
      tags: ['一百零八磴', '天柱山', '松林']
    },
    {
      id: 'shuaifu', short: '帅府', name: '张氏帅府', district: '沈河区', cat: '近代建筑',
      vx: 488, vy: 354, side: 'right', img: 'assets/img/shuaifu.jpg',
      desc: '青砖的中式院落和罗马柱的大青楼挨在一起，一墙之隔，两个时代。张学良在这里住过十几年。',
      tags: ['大青楼', '青砖院落', '民国']
    },
    {
      id: 'liaobo', short: '辽博', name: '辽宁省博物馆', district: '浑南区', cat: '博物馆',
      vx: 468, vy: 462, side: 'right', img: 'assets/img/liaobo.jpg',
      desc: '外形方正如印，内部通高玻璃幕墙。书画藏品是镇馆之底，宋元真迹常年轮换展出。',
      tags: ['书画', '宋元真迹', '方正如印']
    },
    {
      id: 'indmuseum', short: '工业博物馆', name: '中国工业博物馆', district: '铁西区', cat: '工业遗产',
      vx: 300, vy: 356, side: 'left', img: 'assets/img/indmuseum.jpg',
      desc: '原沈阳铸造厂改建，保留整条铸造生产线。天车、齿轮、砂型都在原位，尺度压人。',
      tags: ['铸造馆', '机床馆', '原址改建']
    },
    {
      id: 'cip1905', short: '1905', name: '1905 文创园', district: '铁西区', cat: '工业遗产',
      vx: 350, vy: 300, side: 'top', img: 'assets/img/cip1905.jpg',
      desc: '由老厂房改造，钢架和红砖都没拆，直接在里面开书店、办市集、放演出，是铁西最年轻的一角。',
      tags: ['厂房改造', '市集', '演出']
    },
    {
      id: 'qipanshan', short: '棋盘山', name: '棋盘山', district: '浑南区 · 东北', cat: '山水',
      vx: 648, vy: 228, side: 'right', img: 'assets/img/qipanshan.jpg',
      desc: '雪后的松林与湖面连成一片白，是沈阳人冬天的后花园。再往东，就是一座城市留给山野的呼吸。',
      tags: ['滑雪', '松林', '湖面']
    },
    {
      id: 'caidian', short: '彩电塔', name: '彩电塔', district: '和平区', cat: '城市地标',
      vx: 408, vy: 374, side: 'left', img: 'assets/img/caidian.jpg',
      desc: '辽宁广播电视塔，老沈阳人叫它“彩电塔”。夜里塔身亮起，浑河两岸的灯火就有了坐标。',
      tags: ['辽宁广播电视塔', '夜景', '地标']
    },
    {
      id: 'zhongjie', short: '中街', name: '中街', district: '沈河区', cat: '商业街',
      vx: 505, vy: 300, side: 'right', img: 'assets/img/zhongjie.jpg',
      desc: '1625 年形成的老商业街，青石板被踩得发亮。老字号和网红店一路排到街尾，灯笼从没灭过。',
      tags: ['1625', '青石板', '老字号']
    },
    {
      id: 'hunhe', short: '浑河', name: '浑河', district: '城市水系', cat: '母亲河',
      vx: 606, vy: 404, side: 'bottom', img: 'assets/img/hunhe.jpg',
      desc: '沈阳的母亲河。冬天河面结冰、水汽凝霜，“浑河晚渡”曾是盛京八景之一，如今看的是雾凇。',
      tags: ['雾凇', '平流雾', '晚渡']
    }
  ];

  const spotsBox = document.getElementById('mapSpots');
  const chipsBox = document.getElementById('mapChips');
  const backdrop = document.getElementById('spotBackdrop');
  const closeBtn = document.getElementById('spotClose');
  const nextBtn = document.getElementById('spotNext');
  const panelImg = document.getElementById('spImg');
  const panelMedia = document.getElementById('spMedia');
  const panelNo = document.getElementById('spNo');
  const panelMeta = document.getElementById('spMeta');
  const panelName = document.getElementById('spName');
  const panelDesc = document.getElementById('spDesc');
  const panelTags = document.getElementById('spTags');
  const panelCount = document.getElementById('spCount');

  let current = -1;
  let lastFocus = null;

  /* ---------- 渲染热点与左侧列表 ---------- */
  SPOTS.forEach((s, i) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'spot';
    b.dataset.id = s.id;
    b.dataset.side = s.side || 'bottom';
    b.style.setProperty('--x', ((s.vx / VW) * 100).toFixed(2) + '%');
    b.style.setProperty('--y', ((s.vy / VH) * 100).toFixed(2) + '%');
    b.style.setProperty('--delay', (i * 0.24).toFixed(2) + 's');
    b.setAttribute('aria-label', `查看 ${s.name}（${s.district} · ${s.cat}）`);
    b.innerHTML = `<span class="spot-dot"></span><span class="spot-label">${s.short}</span>`;
    b.addEventListener('click', () => open(i));
    spotsBox.appendChild(b);

    const c = document.createElement('button');
    c.type = 'button';
    c.className = 'map-chip';
    c.dataset.id = s.id;
    c.innerHTML = `<i></i><span>${s.name}</span><small>${s.cat}</small>`;
    c.addEventListener('click', () => open(i));
    chipsBox.appendChild(c);
  });

  /* ---------- 打开面板 ---------- */
  function fill(i) {
    const s = SPOTS[i];
    panelMedia.dataset.file = s.img.split('/').pop();
    panelMedia.classList.remove('is-missing');
    panelImg.onerror = () => panelMedia.classList.add('is-missing');
    panelImg.src = s.img;
    panelImg.alt = s.name;
    if (panelImg.complete && !panelImg.naturalWidth) panelMedia.classList.add('is-missing');
    panelNo.textContent = String(i + 1).padStart(2, '0');
    panelMeta.textContent = `${s.district} · ${s.cat}`;
    panelName.textContent = s.name;
    panelDesc.textContent = s.desc;
    panelTags.innerHTML = s.tags.map((t) => `<span class="chip">${t}</span>`).join('');
    panelCount.textContent = `${String(i + 1).padStart(2, '0')} / ${String(SPOTS.length).padStart(2, '0')}`;
    // 下一处的名字
    const nx = SPOTS[(i + 1) % SPOTS.length];
    nextBtn.dataset.next = String((i + 1) % SPOTS.length);
    nextBtn.innerHTML = `下一处 · ${nx.short} <span aria-hidden="true">→</span>`;
  }

  function setActive(i) {
    const id = SPOTS[i].id;
    spotsBox.querySelectorAll('.spot').forEach((el) => {
      const on = el.dataset.id === id;
      el.classList.toggle('is-active', on);
      el.setAttribute('aria-pressed', String(on));
    });
    chipsBox.querySelectorAll('.map-chip').forEach((el) => el.classList.toggle('is-active', el.dataset.id === id));
  }

  function open(i) {
    if (i < 0 || i >= SPOTS.length) return;
    if (!panel.classList.contains('open')) lastFocus = document.activeElement;
    current = i;
    fill(i);
    setActive(i);
    panel.classList.add('open');
    backdrop.classList.add('open');
    panel.setAttribute('aria-hidden', 'false');
    document.body.classList.add('panel-open');
    // 面板内容轻微重播入场
    panel.querySelector('.sp-body').animate(
      [{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'none' }],
      { duration: 420, easing: 'cubic-bezier(.2,.8,.3,1)' }
    );
    try { history.replaceState(null, '', '#' + SPOTS[i].id); } catch (e) { /* file:// 下个别浏览器不允许，忽略 */ }
    setTimeout(() => closeBtn.focus({ preventScroll: true }), 60);
  }

  function close() {
    if (!panel.classList.contains('open')) return;
    panel.classList.remove('open');
    backdrop.classList.remove('open');
    panel.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('panel-open');
    spotsBox.querySelectorAll('.spot.is-active').forEach((el) => el.classList.remove('is-active'));
    chipsBox.querySelectorAll('.map-chip.is-active').forEach((el) => el.classList.remove('is-active'));
    current = -1;
    try { history.replaceState(null, '', location.pathname + location.search); } catch (e) { /* ignore */ }
    if (lastFocus && typeof lastFocus.focus === 'function') lastFocus.focus({ preventScroll: true });
  }

  closeBtn.addEventListener('click', close);
  backdrop.addEventListener('click', close);
  nextBtn.addEventListener('click', () => open(parseInt(nextBtn.dataset.next, 10)));
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') close();
    if (panel.classList.contains('open') && current > -1) {
      if (e.key === 'ArrowRight') open((current + 1) % SPOTS.length);
      if (e.key === 'ArrowLeft') open((current - 1 + SPOTS.length) % SPOTS.length);
    }
  });

  /* 支持外链直达：map.html#shuaifu 打开对应面板 */
  function openFromHash() {
    const id = decodeURIComponent((location.hash || '').replace('#', ''));
    if (!id) return;
    const i = SPOTS.findIndex((s) => s.id === id);
    if (i > -1) setTimeout(() => {
      open(i);
      const rect = canvas.getBoundingClientRect();
      if (rect.top > innerHeight * 0.6 || rect.bottom < 80) canvas.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 260);
  }
  window.addEventListener('hashchange', openFromHash);
  openFromHash();
})();
