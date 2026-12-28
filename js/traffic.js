/* ==========================================================================
   traffic.js —— 盛京交通图（轨道交通示意图）
   数据：6 条运营线路、15 座换乘站、“三站一场”；截至 2026 年 6 月 30 日
   结构：1 数据 / 2 生成 SVG / 3 图例与信息条 / 4 高亮交互 / 5 滚动入场
   说明：线路走向为示意画法，站距、比例不代表真实距离，不作测绘依据。
   ========================================================================== */
(function () {
  'use strict';

  const host = document.getElementById('trafficMap');
  if (!host) return;

  /* ---------- 1. 数据 ---------- */
  const LINES = [
    {
      id: '1', name: '1号线', color: '#E5483D', from: '十三号街', to: '双马',
      d: 'M 88 330 H 1112',
      meta: ['32 座车站', '2010 年首开 · 2025 年东延至双马'],
      desc: '横贯东西的大动脉：从铁西工业带出发，经沈阳站、太原街、青年大街、中街，一路向东到东陵与双马。',
      stops: [
        { x: 88, y: 330, name: '十三号街', term: true, tx: 80, ty: 310, anchor: 'start' },
        { x: 424, y: 330, name: '沈阳站', tx: 440, ty: 358, anchor: 'end', badge: { x: 377, y: 343 } },
        { x: 628, y: 330, name: '中街', tx: 636, ty: 356, anchor: 'start' },
        { x: 948, y: 330, name: '东陵公园', tx: 948, ty: 356, anchor: 'middle' },
        { x: 1112, y: 330, name: '双马', term: true, tx: 1120, ty: 310, anchor: 'end' }
      ],
      dots: [[146, 330], [206, 330], [840, 330], [1020, 330]]
    },
    {
      id: '2', name: '2号线', color: '#F29B38', from: '蒲田路', to: '桃仙机场',
      d: 'M 540 64 L 540 150 L 560 170 L 560 360 L 605 405 L 605 545 L 630 570 L 630 610 L 690 670 L 690 710',
      meta: ['33 座车站', '2011 年首开 · 2023 年南延直达机场'],
      desc: '南北中轴：从城北蒲田路南下，串起北陵、沈阳北站、青年大街、工业展览馆、奥体中心，终点直抵桃仙机场。',
      stops: [
        { x: 540, y: 64, name: '蒲田路', term: true, tx: 554, ty: 68, anchor: 'start' },
        { x: 540, y: 150, name: '北陵公园', tx: 524, ty: 155, anchor: 'end' },
        { x: 605, y: 450, name: '五里河', tx: 620, ty: 455, anchor: 'start' },
        { x: 630, y: 570, name: '省博物馆', tx: 646, ty: 576, anchor: 'start' },
        { x: 690, y: 710, name: '桃仙机场', term: true, tx: 706, ty: 706, anchor: 'start', sub: 'SHENYANG TAOXIAN · SHE' }
      ],
      dots: [[560, 280]]
    },
    {
      id: '3', name: '3号线', color: '#E8629B', from: '李达', to: '方家栏',
      d: 'M 88 405 H 870',
      meta: ['27 座车站', '2024 年西段开通 · 2026 年全线贯通'],
      desc: '南部东西向新干线：从铁西中德园一路向东，穿过于洪新城、砂阳、三好街、工业展览馆与南塔，止于方家栏。',
      stops: [
        { x: 88, y: 405, name: '李达', term: true, tx: 80, ty: 387, anchor: 'start' },
        { x: 170, y: 405, name: '工业大学', tx: 170, ty: 427, anchor: 'middle' },
        { x: 530, y: 405, name: '三好街', tx: 530, ty: 427, anchor: 'middle' },
        { x: 665, y: 405, name: '南塔', tx: 665, ty: 427, anchor: 'middle' },
        { x: 870, y: 405, name: '方家栏', term: true, tx: 886, ty: 410, anchor: 'start' }
      ],
      dots: [[392, 405]]
    },
    {
      id: '4', name: '4号线', color: '#8B6FD6', from: '正新路', to: '创新路',
      d: 'M 790 82 L 790 150 L 710 230 L 560 230 L 500 230 L 460 270 L 460 530 L 560 630 L 640 710',
      meta: ['23 座车站', '2023 年开通'],
      desc: '纵贯南北的“L”形干线：从东北的正新路进城，串起合作街、沈阳北站、太原街、砂阳、长白南，再向南到沈阳南站与创新路。',
      stops: [
        { x: 790, y: 82, name: '正新路', term: true, tx: 806, ty: 87, anchor: 'start' },
        { x: 560, y: 630, name: '沈阳南站', tx: 538, ty: 652, anchor: 'end', badge: { x: 473, y: 637 } },
        { x: 640, y: 710, name: '创新路', term: true, tx: 656, ty: 716, anchor: 'start' }
      ],
      dots: [[644, 230], [608, 230], [520, 230], [482, 248], [460, 440], [460, 472]]
    },
    {
      id: '9', name: '9号线', color: '#38A8E0', from: '怒江公园', to: '建筑大学',
      d: 'M 356 112 L 356 176 L 400 220 L 400 260 L 330 330 L 330 440 L 395 505 L 790 505 L 855 570',
      meta: ['23 座车站', '2019 年开通'],
      desc: '“L”形走廊：从怒江公园向南，沿铁西广场、大通湖街下穿浑河，走长白岛与奥体中心，沿浑南大道直达建筑大学。',
      stops: [
        { x: 356, y: 112, name: '怒江公园', term: true, tx: 370, ty: 108, anchor: 'start' },
        { x: 855, y: 570, name: '建筑大学', term: true, tx: 841, ty: 592, anchor: 'end' }
      ],
      dots: [[400, 240], [385, 275], [368, 292], [330, 352], [330, 372], [330, 389], [330, 424], [352, 462],
        [420, 505], [492, 505], [525, 505], [558, 505], [650, 505], [700, 505], [750, 505]]
    },
    {
      id: '10', name: '10号线', color: '#8CC152', from: '丁香湖', to: '张沙布',
      d: 'M 280 110 L 280 150 L 350 220 L 430 220 L 455 195 L 680 195 L 680 250 L 720 290 L 720 360 L 765 405 L 765 440 L 790 465 L 790 505 L 840 505 L 940 555',
      meta: ['21 座车站', '2020 年开通'],
      desc: '城北与城东的半环线：从丁香湖出发，经中医药大学、合作街、滂江街、江东街，在长青南街与 9 号线再次相交换乘，止于张沙布。',
      stops: [
        { x: 280, y: 110, name: '丁香湖', term: true, tx: 266, ty: 115, anchor: 'end' },
        { x: 940, y: 555, name: '张沙布', term: true, tx: 954, ty: 560, anchor: 'start' }
      ],
      dots: [[280, 132], [313, 183], [336, 206], [372, 220], [443, 208], [486, 195], [520, 195], [602, 195],
        [632, 195], [658, 195], [680, 212], [702, 272], [720, 306], [720, 345], [738, 378], [752, 392],
        [778, 453], [865, 505], [890, 530]]
    }
  ];

  /* 15 座换乘站（全部为两线换乘，与沈阳地铁官网 2026 年 6 月名单一致） */
  const INTER = [
    { name: '青年大街', lines: ['1', '2'], x: 560, y: 330, tx: 574, ty: 318, anchor: 'start' },
    { name: '太原街', lines: ['1', '4'], x: 460, y: 330, tx: 446, ty: 318, anchor: 'end' },
    { name: '铁西广场', lines: ['1', '9'], x: 330, y: 330, tx: 316, ty: 318, anchor: 'end' },
    { name: '滂江街', lines: ['1', '10'], x: 720, y: 330, tx: 734, ty: 318, anchor: 'start' },
    { name: '工业展览馆', lines: ['2', '3'], x: 605, y: 405, tx: 619, ty: 396, anchor: 'start' },
    { name: '沈阳北站', lines: ['2', '4'], x: 560, y: 230, tx: 544, ty: 214, anchor: 'end', badge: { x: 464, y: 196 } },
    { name: '奥体中心', lines: ['2', '9'], x: 605, y: 505, tx: 619, ty: 525, anchor: 'start' },
    { name: '中医药大学', lines: ['2', '10'], x: 560, y: 195, tx: 574, ty: 184, anchor: 'start' },
    { name: '砂阳', lines: ['3', '4'], x: 460, y: 405, tx: 446, ty: 418, anchor: 'end' },
    { name: '大通湖街', lines: ['3', '9'], x: 330, y: 405, tx: 316, ty: 418, anchor: 'end' },
    { name: '江东街', lines: ['3', '10'], x: 765, y: 405, tx: 779, ty: 396, anchor: 'start' },
    { name: '长白南', lines: ['4', '9'], x: 460, y: 505, tx: 444, ty: 524, anchor: 'end' },
    { name: '合作街', lines: ['4', '10'], x: 680, y: 230, tx: 694, ty: 247, anchor: 'start' },
    { name: '长青南街', lines: ['9', '10'], x: 790, y: 505, tx: 804, ty: 492, anchor: 'start' },
    { name: '淮河街沈医二院', lines: ['9', '10'], x: 400, y: 220, tx: 414, ty: 241, anchor: 'start' }
  ];

  /* ---------- 2. 生成 SVG ---------- */
  const badge = (b) => `
    <g class="tl-badge tl-rail" transform="translate(${b.x} ${b.y})">
      <rect width="17" height="17" rx="4"/><text x="8.5" y="12.4" text-anchor="middle">铁</text>
    </g>`;

  const linesSvg = LINES.map((L, i) => {
    const dots = (L.dots || []).map(([x, y]) => `<circle class="tl-minor" cx="${x}" cy="${y}" r="2.8"/>`).join('');
    const stops = (L.stops || []).map((s) => {
      const circle = s.term
        ? `<circle class="tl-dot tl-dot--ring" cx="${s.x}" cy="${s.y}" r="7.4"/><circle class="tl-dot tl-dot--core" cx="${s.x}" cy="${s.y}" r="2.6"/>`
        : `<circle class="tl-dot" cx="${s.x}" cy="${s.y}" r="3.6"/>`;
      const sub = s.sub ? `<text class="tl-label tl-label--sub" x="${s.tx}" y="${s.ty + 14}" text-anchor="${s.anchor}">${s.sub}</text>` : '';
      return `<g class="tl-stop">${circle}</g>
        <text class="tl-label${s.term ? ' tl-label--term' : ''}" x="${s.tx}" y="${s.ty}" text-anchor="${s.anchor}">${s.name}</text>${sub}
        ${s.badge ? badge(s.badge) : ''}`;
    }).join('');
    return `<g class="tl-line" data-line="${L.id}" style="--c:${L.color};--i:${i}">
      <path class="tl-under tl-draw" d="${L.d}" pathLength="1"/>
      <path class="tl-stroke tl-draw" d="${L.d}" pathLength="1"/>
      ${dots}${stops}
    </g>`;
  }).join('');

  const interSvg = INTER.map((it) => `<g class="tl-inter" data-lines="${it.lines.join(',')}">
      <circle class="tl-x" cx="${it.x}" cy="${it.y}" r="8.6"/>
      <circle class="tl-x-core" cx="${it.x}" cy="${it.y}" r="2.6"/>
      <text class="tl-xlabel" x="${it.tx}" y="${it.ty}" text-anchor="${it.anchor}">${it.name}</text>
      ${it.badge ? badge(it.badge) : ''}
    </g>`).join('');

  const RIVER = 'M 0 492 C 190 510 320 470 480 480 C 640 490 820 472 1200 440';

  host.innerHTML = `
    <svg class="tl-svg" viewBox="0 0 1200 800" role="img" aria-labelledby="tlTitle tlDesc">
      <title id="tlTitle">盛京轨道交通示意图</title>
      <desc id="tlDesc">沈阳地铁 1、2、3、4、9、10 号线示意：标注全部 15 座换乘站、沈阳站、沈阳北站、沈阳南站、桃仙机场，以及浑河、二环与三环。</desc>

      <g class="tl-backdrop">
        <ellipse class="tl-ring" cx="600" cy="400" rx="520" ry="330" transform="rotate(-4 600 400)"/>
        <ellipse class="tl-ring" cx="588" cy="382" rx="330" ry="215" transform="rotate(-3 588 382)"/>
        <text class="tl-ring-label" x="52" y="318">三环</text>
        <text class="tl-ring-label" x="292" y="240" text-anchor="end">二环</text>
        <path class="tl-river-band" d="${RIVER}"/>
        <path class="tl-river-line" d="${RIVER}"/>
        <text class="tl-river-label" x="946" y="452" transform="rotate(-4 946 452)">浑 河</text>
        <text class="tl-context" x="186" y="272">铁西</text>
        <text class="tl-context" x="706" y="646">浑南</text>
        <text class="tl-context" x="1118" y="122" text-anchor="end">棋盘山</text>
        <text class="tl-context tl-context--sm" x="1118" y="140" text-anchor="end">QIPANSHAN</text>
      </g>

      <g class="tl-lines">${linesSvg}</g>

      <g class="tl-land">
        <rect class="tl-land-diamond" x="666" y="366" width="9" height="9" transform="rotate(45 670.5 370.5)"/>
        <text class="tl-land-label" x="685" y="375">盛京故宫</text>
      </g>

      <g class="tl-inters">${interSvg}</g>
    </svg>`;

  const svg = host.querySelector('svg');

  const legend = document.getElementById('trafficLegend');
  if (legend) {
    legend.innerHTML = LINES.map((L) =>
      `<button class="tl-tab" type="button" data-line="${L.id}" style="--c:${L.color}" aria-pressed="false">` +
      `<i></i><b>${L.name}</b><small>${L.from} ↔ ${L.to}</small></button>`
    ).join('');
  }
  const tabs = Array.from(document.querySelectorAll('#trafficLegend .tl-tab'));
  const info = document.getElementById('trafficInfo');

  /* ---------- 3. 信息条 ---------- */
  const OVERVIEW = {
    html: `<span class="ti-line ti-line--all"><i></i>全线网</span>
      <div class="ti-main">
        <b>六线穿城 · 十五座换乘站</b>
        <p>把鼠标移到图例或线路上，可单独高亮一条线；点击图例可锁定，再点一次恢复全图。</p>
      </div>
      <div class="ti-tags"><span>1 / 2 / 3 / 4 / 9 / 10 号线</span><span>“三站一场”地铁直达</span></div>`
  };

  function renderInfo(id) {
    if (!info) return;
    if (!id) { info.innerHTML = OVERVIEW.html; return; }
    const L = LINES.find((l) => l.id === id);
    if (!L) { info.innerHTML = OVERVIEW.html; return; }
    info.innerHTML = `<span class="ti-line" style="--c:${L.color}"><i></i>${L.name}</span>
      <div class="ti-main">
        <b>${L.from} <span>↔</span> ${L.to}</b>
        <p>${L.desc}</p>
      </div>
      <div class="ti-tags">${L.meta.map((m) => `<span>${m}</span>`).join('')}</div>`;
  }

  /* ---------- 4. 高亮交互 ---------- */
  let locked = null;
  let hovered = null;

  function apply(id) {
    host.classList.toggle('is-focus', !!id);
    svg.querySelectorAll('.tl-line').forEach((g) => g.classList.toggle('is-hot', g.dataset.line === id));
    svg.querySelectorAll('.tl-inter').forEach((g) => {
      const has = g.dataset.lines.split(',').indexOf(id) > -1;
      g.classList.toggle('is-hot', !!id && has);
    });
    tabs.forEach((b) => {
      const on = b.dataset.line === id;
      b.classList.toggle('is-active', on);
      b.setAttribute('aria-pressed', String(on));
    });
    renderInfo(id);
  }
  function sync() { apply(hovered || locked); }

  tabs.forEach((tab) => {
    const id = tab.dataset.line;
    tab.addEventListener('mouseenter', () => { hovered = id; sync(); });
    tab.addEventListener('mouseleave', () => { hovered = null; sync(); });
    tab.addEventListener('click', () => {
      locked = locked === id ? null : id;
      hovered = null;
      sync();
    });
  });

  svg.querySelectorAll('.tl-line').forEach((g) => {
    const id = g.dataset.line;
    g.addEventListener('pointerenter', (e) => { if (e.pointerType === 'touch') return; hovered = id; sync(); });
    g.addEventListener('pointerleave', (e) => { if (e.pointerType === 'touch') return; hovered = null; sync(); });
    g.addEventListener('click', () => { locked = locked === id ? null : id; hovered = null; sync(); });
  });

  apply(null);

  /* ---------- 5. 滚动入场：线路依次“画”出来 ---------- */
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (!en.isIntersecting) return;
        host.classList.add('is-live');
        io.disconnect();
      });
    }, { threshold: 0.16 });
    io.observe(host);
  } else {
    host.classList.add('is-live');
  }
})();
