/* ==========================================================================
   fortune.js —— 古风抽签 · 盛京食签（fortune.html）
   基础：移植自用户提供的「盛京食签」单页交互（24 道签文、六类筛选、SVG 签筒、
        竹签音效、结果/图鉴/历史弹窗、复制与 localStorage）
   改良：无 jQuery / 无外链；弹窗焦点管理与 ARIA；历史条目可点开复看；音效偏好
        记忆；分类计数；#lot-08 深链；空格键仅在无弹窗、非输入状态触发
   ========================================================================== */
(function () {
  'use strict';

  /* ---------- 1. 沈阳美食签文数据库（24 道，移植自参考稿） ---------- */
  const FORTUNES = [
    {
      id: 1, num: '第壹签', level: '上上签', name: '老边饺子', category: '饺子面点',
      poem: ['薄皮大馅滚水浮', '煸馅生香岁月悠', '百年盛京一碗暖', '三鲜入梦解乡愁'],
      tip: '必点百年煸馅饺子，搭配一碗热腾腾的原汤，加两勺蒜泥陈醋最地道。',
      place: '中街老边饺子馆总店'
    },
    {
      id: 2, num: '第贰签', level: '大吉', name: '沈阳拌鸡架', category: '烤肉鸡架',
      poem: ['骨香肉嫩滋味长', '辣椒陈醋满庭芳', '老雪一瓶碰月色', '盛京夜话醉斜阳'],
      tip: '酸甜口加微辣，拌入香菜与榨菜末，配上一瓶绿瓶老雪花绝了。',
      place: '铁西群乐饭店 / 彩电塔夜市'
    },
    {
      id: 3, num: '第叁签', level: '上上签', name: '西塔大冷面', category: '热乎汤面',
      poem: ['银丝如雪入冰汤', '牛肉辣酱琥珀光', '酸甜咸辣齐唤醒', '一口清凉透肺肠'],
      tip: '正宗荞麦现压面，先喝一口带冰碴的咸口汤，再拌辣白菜与牛肉片。',
      place: '和平区西塔街老字号冷面馆'
    },
    {
      id: 4, num: '第肆签', level: '大吉', name: '泥炉烤肉', category: '烤肉鸡架',
      poem: ['炭火微红炉泥温', '秘制牛肉滋滋闻', '苏子叶裹蒜片香', '一顿烤肉抵千金'],
      tip: '点一份黑椒牛肉和护心肉，蘸干料或麻酱，用苏子叶卷着蒜片吃。',
      place: '西塔 / 浑南 / 太原街人气泥炉店'
    },
    {
      id: 5, num: '第伍签', level: '暖心签', name: '老四季抻面+鸡架', category: '热乎汤面',
      poem: ['鸡汤滚沸面如丝', '榨菜香菜点翠时', '一碗热乎抵寒风', '老沈烟火最相思'],
      tip: '抻面要“一细”，鸡架选熏的或煮的，倒满陈醋和辣椒油，灵魂在于那碗鸡汤。',
      place: '沈阳大街小巷老四季门店'
    },
    {
      id: 6, num: '第陆签', level: '上上签', name: '李连贵熏肉大饼', category: '老字号',
      poem: ['酥饼层层焦黄脆', '熏肉肥而不腻垂', '甜面酱抹葱丝卷', '百年御膳口留香'],
      tip: '刚出锅的大饼夹上温热的熏肉，刷甜面酱配大葱丝，再喝一碗蛋花汤。',
      place: '中街 / 皇姑李连贵熏肉大饼'
    },
    {
      id: 7, num: '第柒签', level: '大吉', name: '锅包肉', category: '硬菜炖煮',
      poem: ['金黄酥脆糖醋香', '外焦里嫩耀华光', '姜丝胡萝卜点缀', '一口咔嚓满堂芳'],
      tip: '一定要趁热吃！老式糖醋口酸甜呛鼻，酥脆外壳裹着嫩里脊。',
      place: '中街老牌东北菜馆 / 鹿鸣春'
    },
    {
      id: 8, num: '第捌签', level: '暖心签', name: '东北铁锅炖', category: '硬菜炖煮',
      poem: ['大铁锅里沸烟霞', '排骨豆角炖粉花', '锅边贴满玉米饼', '寒冬围坐乐无涯'],
      tip: '点大鹅或排骨豆角土豆，锅边贴上黄澄澄的玉米饼子，沾满肉汤香迷糊。',
      place: '浑南 / 铁西 / 皇姑农家铁锅炖'
    },
    {
      id: 9, num: '第玖签', level: '中吉', name: '杨家吊炉饼配鸡蛋糕', category: '老字号',
      poem: ['炭火上下烘饼圆', '外酥内软金丝连', '嫩滑鸡蛋糕配菜', '老沈早点胜神仙'],
      tip: '吊炉饼撕着吃层层分明，配一碗淋了香油酱油的嫩滑鸡蛋糕。',
      place: '沈河区杨家吊炉饼鸡蛋糕'
    },
    {
      id: 10, num: '第拾签', level: '暖心签', name: '酸菜白肉血肠', category: '硬菜炖煮',
      poem: ['酸菜金黄炖五花', '血肠滑嫩汤如霞', '蘸上韭菜花蒜泥', '暖遍全身不思家'],
      tip: '酸菜吸饱了五花肉的油脂，白肉肥而不腻，配一碟蒜泥韭菜花腐乳汁。',
      place: '铁西 / 大东老式铜火锅店'
    },
    {
      id: 11, num: '第拾壹签', level: '大吉', name: '马家烧麦', category: '老字号',
      poem: ['柔皮如纸拢云烟', '羊肉鲜香汁满圆', '一壶茉莉解油腻', '两百年味在舌尖'],
      tip: '羊肉烧麦趁热轻咬先喝汤，配一壶热茉莉花茶和解腻的羊杂汤。',
      place: '中街 / 小西门马家烧麦'
    },
    {
      id: 12, num: '第拾贰签', level: '暖心签', name: '老式羊杂汤', category: '热乎汤面',
      poem: ['奶白热汤浮油花', '羊肚羊肝切细纱', '胡椒香菜暖脾胃', '寒风吹散步生花'],
      tip: '多放白胡椒粉和香菜，配两个刚出炉的酥皮烧饼泡进汤里吃。',
      place: '皇姑 / 北行 / 大东老字号羊汤'
    },
    {
      id: 13, num: '第拾叁签', level: '小满', name: '烤冷面', category: '街头小吃',
      poem: ['铁板滋滋金皮脆', '卧蛋加肠卷酱味', '酸甜辣香葱花点', '夜市街头手不空'],
      tip: '必须加蛋加肠加卫龙辣条或芝士，刷多多的蒜蓉辣酱和醋，酸甜口绝佳。',
      place: '彩电塔夜市 / 兴顺夜市 / 太原街'
    },
    {
      id: 14, num: '第拾肆签', level: '上上签', name: '雪绵豆沙', category: '老字号',
      poem: ['云团如雪裹甘甜', '豆沙绵密暖心间', '白糖轻撒如初雪', '盛京甜品第一仙'],
      tip: '趁热吃蓬松如云朵，外层蛋清微微发脆，内里红豆沙甜而不腻。',
      place: '中街老牌东北菜馆'
    },
    {
      id: 15, num: '第拾伍签', level: '中吉', name: '地三鲜', category: '硬菜炖煮',
      poem: ['土豆软糯茄子香', '青椒翠绿挂油光', '蒜香浓郁下饭菜', '两碗米饭不算多'],
      tip: '最经典的东北下饭神菜，配上一碗热气腾腾的东北盘锦大米饭。',
      place: '沈阳任意一家东北家常菜馆'
    },
    {
      id: 16, num: '第拾陆签', level: '大吉', name: '溜肉段', category: '硬菜炖煮',
      poem: ['酥香肉段裹勾芡', '蒜末青椒提鲜艳', '外脆里嫩汁浓厚', '一盘扫光心也欢'],
      tip: '咸鲜口锅包肉的兄弟，外壳酥脆挂满蒜香芡汁，配冰镇饮料更爽。',
      place: '铁西群乐饭店 / 社区老饭馆'
    },
    {
      id: 17, num: '第拾柒签', level: '中吉', name: '焦溜丸子', category: '硬菜炖煮',
      poem: ['圆滚丸子金红衣', '外焦里软味无穷', '汤汁包裹咸香足', '团圆美满好兆头'],
      tip: '现炸的肉丸子裹上酸甜咸香的芡汁，咬开肉香四溢。',
      place: '沈河 / 皇姑老式饭店'
    },
    {
      id: 18, num: '第拾捌签', level: '小满', name: '朝鲜族米肠打糕', category: '街头小吃',
      poem: ['糯米软糯沾豆粉', '米肠鲜香蘸辣酱', '西塔风情街角寻', '一口甜蜜一路香'],
      tip: '米肠蘸着虾酱或辣椒盐吃，打糕趁新鲜吃软糯拉丝、满口豆香。',
      place: '西塔街朝鲜族传统市场'
    },
    {
      id: 19, num: '第拾玖签', level: '小满', name: '炒焖子', category: '街头小吃',
      poem: ['晶莹薯粉煎金黄', '麻酱蒜泥拌得香', '焦脆软糯双层味', '夜市排队长如龙'],
      tip: '一定要煎到带“嘎巴”（焦壳），多放麻酱、蒜水和辣椒油。',
      place: '彩电塔夜市 / 太原街小吃街'
    },
    {
      id: 20, num: '第贰拾签', level: '大吉', name: '老雪配毛豆', category: '烤肉鸡架',
      poem: ['绿瓶老雪冰透心', '五香毛豆花生新', '三五好友围桌坐', '吹牛畅饮到夜深'],
      tip: '大绿棒子老雪花冰镇后口感最爽，配上一盘花椒八角煮的毛豆花生。',
      place: '铁西 / 沈河大排档与烧烤摊'
    },
    {
      id: 21, num: '第贰拾壹签', level: '小满', name: '八王寺汽水配炸串', category: '街头小吃',
      poem: ['桔子汽水气泡欢', '酥脆炸串刷酱甜', '儿时记忆瞬间醒', '一口快乐回童年'],
      tip: '选一瓶玻璃瓶桔子味八王寺，配一把炸鸡柳、蘑菇、茄盒和面筋。',
      place: '中街 / 北行 / 彩电塔夜市'
    },
    {
      id: 22, num: '第贰拾贰签', level: '中吉', name: '熏鸡架', category: '烤肉鸡架',
      poem: ['红亮油润熏香浓', '手撕慢嚼滋味丰', '下酒追剧皆相宜', '越啃越香停不住'],
      tip: '不用过多调味，直接手撕着啃，带着淡淡的糖熏与柏木香气。',
      place: '沈阳各大熟食老字号'
    },
    {
      id: 23, num: '第贰拾叁签', level: '暖心签', name: '砂锅坛肉', category: '硬菜炖煮',
      poem: ['五花肉块炖酥烂', '砂锅滚沸香气漫', '肥而不腻入口化', '浇汤拌饭美如画'],
      tip: '坛肉一定要肥瘦相间，连肉带浓汤浇在大米饭上，配一颗虎皮卤蛋。',
      place: '太原街 / 北行 / 中街老式砂锅店'
    },
    {
      id: 24, num: '第贰拾肆签', level: '上上签', name: '沈阳小串烧烤', category: '烤肉鸡架',
      poem: ['炭火青烟映星河', '小串吱吱唱欢歌', '一把筋皮两串肉', '人间烟火莫错过'],
      tip: '牛板筋、实蛋、心管、鸡脆骨轮着点，撒满孜然辣椒面，配大蒜吃。',
      place: '和平区 / 铁西区 / 沈河区烧烤街'
    }
  ];

  const CATEGORIES = ['全部', '热乎汤面', '烤肉鸡架', '饺子面点', '硬菜炖煮', '街头小吃', '老字号'];
  const STORAGE_KEY = 'shengjing_shiqian_history_v1';
  const SOUND_KEY = 'sj_fortune_sound';
  const MAX_HISTORY = 30;

  const $ = (s, c) => (c || document).querySelector(s);
  const $$ = (s, c) => Array.from((c || document).querySelectorAll(s));
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const pad = (n) => String(n).padStart(2, '0');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const byId = (id) => FORTUNES.find((f) => f.id === Number(id));

  let currentCategory = '全部';
  let soundEnabled = true;
  let isDrawing = false;
  let currentFortune = null;
  let lastDrawnId = 0;

  const tube = $('#fortuneTubeSvg');
  const tubeWrap = $('#tubeContainer');
  const risingStick = $('#risingStick');
  const statusHint = $('#statusHint');
  const categoryBar = $('#categoryBar');
  const drawBtn = $('#drawBtn');
  const viewAllBtn = $('#viewAllBtn');
  const historyBtn = $('#historyBtn');
  const soundToggle = $('#soundToggle');
  const soundIcon = $('#soundIcon');
  const soundText = $('#soundText');
  const resultModal = $('#resultModal');
  const allModal = $('#allModal');
  const historyModal = $('#historyModal');
  const allGrid = $('#allGrid');
  const historyList = $('#historyList');
  if (!tube || !tubeWrap || !categoryBar || !resultModal) return;

  let activeMask = null;
  let returnFocus = null;
  let pendingReturnFocus = null;

  /* ---------- 2. Web Audio 竹签碰撞音效 ---------- */
  let audioCtx = null;
  try { soundEnabled = localStorage.getItem(SOUND_KEY) !== '0'; } catch (e) { /* 隐私模式兜底 */ }

  function initAudio() {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) return null;
    if (!audioCtx) audioCtx = new AudioContext();
    if (audioCtx.state === 'suspended') audioCtx.resume();
    return audioCtx;
  }

  function playBambooClick(delay, pitch) {
    if (!soundEnabled) return;
    try {
      const ctx = initAudio();
      if (!ctx) return;
      const now = ctx.currentTime + (delay || 0);
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(680 * pitch, now);
      osc.frequency.exponentialRampToValueAtTime(240 * pitch, now + 0.055);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.18, now + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.075);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.08);
    } catch (e) { /* 忽略音频异常 */ }
  }

  function playShakeSounds() {
    [0.05, 0.17, 0.28, 0.42, 0.55, 0.68, 0.83, 0.96].forEach((t) => {
      playBambooClick(t, 0.85 + Math.random() * 0.45);
    });
  }

  function syncSoundUI() {
    if (soundIcon) soundIcon.textContent = soundEnabled ? '🔊' : '🔇';
    if (soundText) soundText.textContent = soundEnabled ? '音效开' : '已静音';
    if (soundToggle) {
      soundToggle.setAttribute('aria-pressed', String(soundEnabled));
      soundToggle.title = soundEnabled ? '竹签音效：开（点击静音）' : '竹签音效：关（点击开启）';
    }
  }

  /* ---------- 3. 轻提示（沿用参考稿样式；位于弹窗之上） ---------- */
  let toastTimer = 0;
  function showToast(msg) {
    const el = $('#toast');
    if (!el) return;
    el.textContent = msg;
    el.style.opacity = '1';
    el.style.transform = 'translate(-50%, -6px)';
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      el.style.opacity = '0';
      el.style.transform = 'translate(-50%, 0)';
    }, 2200);
  }

  /* ---------- 4. 分类与签池 ---------- */
  function getFilteredPool() {
    if (currentCategory === '全部') return FORTUNES;
    return FORTUNES.filter((item) => item.category === currentCategory);
  }

  function baseHint() {
    const n = getFilteredPool().length;
    return currentCategory === '全部'
      ? `轻点签筒 或 按空格键摇签（全部 ${n} 道）`
      : `已筛选「${currentCategory}」共 ${n} 道食签，轻点摇签`;
  }

  function renderCategories() {
    categoryBar.innerHTML = CATEGORIES.map((cat) => {
      const count = cat === '全部' ? FORTUNES.length : FORTUNES.filter((f) => f.category === cat).length;
      const on = cat === currentCategory;
      return `<button type="button" class="cat-pill px-3.5 py-1.5 rounded-full text-xs sm:text-sm tracking-wider${on ? ' active' : ''}" data-cat="${esc(cat)}" aria-pressed="${on}">${esc(cat)}<span class="cat-count">${count}</span></button>`;
    }).join('');
  }

  function setBusy(on) {
    [tubeWrap, drawBtn, viewAllBtn, historyBtn].forEach((b) => { if (b) b.disabled = on; });
    if (tubeWrap) tubeWrap.setAttribute('aria-busy', String(on));
  }

  function pickFromPool(pool) {
    let list = pool;
    if (pool.length > 1) {
      const filtered = pool.filter((f) => f.id !== lastDrawnId);
      if (filtered.length) list = filtered;
    }
    try {
      const arr = new Uint32Array(1);
      window.crypto.getRandomValues(arr);
      return list[arr[0] % list.length];
    } catch (e) {
      return list[Math.floor(Math.random() * list.length)];
    }
  }

  /* ---------- 5. 弹窗通用管理（焦点、Esc、Tab 循环、滚动锁） ---------- */
  function focusables(mask) {
    return $$('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])', mask)
      .filter((el) => !el.disabled && el.offsetParent !== null);
  }

  function openModal(mask, focusSel) {
    if (!mask) return;
    if (activeMask && activeMask !== mask) {
      activeMask.classList.add('hidden');
      activeMask.classList.remove('flex');
      activeMask.setAttribute('aria-hidden', 'true');
    }
    if (!activeMask) {
      const ae = document.activeElement;
      if (ae && ae !== document.body && document.contains(ae) && !ae.closest('.sj-modal')) returnFocus = ae;
      else if (!returnFocus || !document.contains(returnFocus)) returnFocus = null;
    }
    activeMask = mask;
    mask.classList.remove('hidden');
    mask.classList.add('flex');
    mask.setAttribute('aria-hidden', 'false');
    document.body.classList.add('modal-open');
    requestAnimationFrame(() => {
      const target = (focusSel && mask.querySelector(focusSel)) || mask.querySelector('button');
      if (target) { try { target.focus({ preventScroll: true }); } catch (e) { target.focus(); } }
    });
  }

  function closeActiveModal(restore) {
    if (!activeMask) return;
    activeMask.classList.add('hidden');
    activeMask.classList.remove('flex');
    activeMask.setAttribute('aria-hidden', 'true');
    activeMask = null;
    document.body.classList.remove('modal-open');
    if (restore !== false) {
      if (returnFocus && document.contains(returnFocus) && typeof returnFocus.focus === 'function') {
        try { returnFocus.focus({ preventScroll: true }); } catch (e) { /* ignore */ }
      }
      returnFocus = null;
    }
  }

  /* ---------- 6. 抽签结果（双面翻牌：正面签文 · 背面美食） ---------- */
  function foodImgOf(fortune) {
    return 'assets/img/food/food-' + pad(fortune.id) + '.jpg';
  }

  function resetFlip() {
    const scene = $('#flipScene');
    if (!scene) return;
    scene.classList.remove('is-flipped');
    scene.setAttribute('aria-pressed', 'false');
    scene.setAttribute('aria-label', '点击翻面，查看签文对应的美食照片');
  }

  function toggleFlip() {
    const scene = $('#flipScene');
    if (!scene) return;
    const flipped = scene.classList.toggle('is-flipped');
    scene.setAttribute('aria-pressed', String(flipped));
    scene.setAttribute('aria-label', flipped ? '点击翻回签文正面' : '点击翻面，查看签文对应的美食照片');
    playBambooClick(0, flipped ? 1.25 : 1.05);
  }

  function openResultModal(fortune, save) {
    currentFortune = fortune;
    $('#resBadge').textContent = fortune.level;
    $('#resNumber').textContent = fortune.num;
    $('#resCategory').textContent = fortune.category;
    const nameEl = $('#resName');
    nameEl.textContent = fortune.name;
    nameEl.className = 'dj-title text-3xl sm:text-4xl font-black title-gradient py-1 mt-2 px-4' +
      (fortune.name.length >= 9 ? ' is-xlong' : fortune.name.length >= 7 ? ' is-long' : '');
    $('#resPoem').innerHTML = fortune.poem.map((line) => `<p>${esc(line)}</p>`).join('');
    $('#resTip').textContent = fortune.tip;
    $('#resPlace').textContent = fortune.place;

    // 背面（食面）：美食照片 + 简介
    const photo = $('#resPhoto');
    if (photo) {
      photo.src = foodImgOf(fortune);
      photo.alt = fortune.name + ' 实景照片';
    }
    $('#resBackName').textContent = fortune.name;
    $('#resBackName').className = 'dj-title text-2xl sm:text-[1.7rem] font-black title-gradient leading-tight px-3' +
      (fortune.name.length >= 9 ? ' is-xlong' : fortune.name.length >= 7 ? ' is-long' : '');
    $('#resBackCategory').textContent = fortune.category;
    const backLevel = $('#resBackLevel');
    if (backLevel) backLevel.textContent = fortune.level;

    resetFlip();
    const copyBtn = $('#copyResultBtn');
    if (copyBtn) copyBtn.textContent = '收下此签';
    if (save) saveToHistory(fortune);
    openModal(resultModal, '#closeResultBtn');
    if (pendingReturnFocus && document.contains(pendingReturnFocus)) returnFocus = pendingReturnFocus;
    pendingReturnFocus = null;
  }

  function triggerDraw() {
    if (isDrawing) return;
    const pool = getFilteredPool();
    if (!pool.length) return;

    isDrawing = true;
    const hadModal = !!activeMask;
    const triggerEl = document.activeElement;
    closeActiveModal(false);
    if (!hadModal && triggerEl && triggerEl !== document.body && document.contains(triggerEl) && !triggerEl.closest('.sj-modal')) {
      pendingReturnFocus = triggerEl;
    }

    const picked = pickFromPool(pool);
    lastDrawnId = picked.id;

    setBusy(true);
    statusHint.textContent = '心诚则灵，正在摇签……';
    tube.classList.remove('shaking');
    risingStick.classList.remove('rising-stick');
    risingStick.setAttribute('opacity', '0');
    void tube.offsetWidth;
    tube.classList.add('shaking');
    playShakeSounds();

    const riseAt = reduceMotion ? 40 : 950;
    const doneAt = reduceMotion ? 160 : 1550;
    setTimeout(() => {
      risingStick.classList.add('rising-stick');
      playBambooClick(0, 1.35);
    }, riseAt);
    setTimeout(() => {
      tube.classList.remove('shaking');
      isDrawing = false;
      setBusy(false);
      statusHint.textContent = baseHint();
      openResultModal(picked, true);
    }, doneAt);
  }

  /* ---------- 7. 今日签运（localStorage，最多 30 条） ---------- */
  function getHistory() {
    try {
      const list = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
      return Array.isArray(list) ? list : [];
    } catch (e) { return []; }
  }

  function saveToHistory(fortune) {
    try {
      const now = new Date();
      const timeStr = `${now.getMonth() + 1}月${now.getDate()}日 ${pad(now.getHours())}:${pad(now.getMinutes())}`;
      const list = getHistory();
      list.unshift({
        id: fortune.id, num: fortune.num, name: fortune.name,
        level: fortune.level, category: fortune.category, time: timeStr
      });
      localStorage.setItem(STORAGE_KEY, JSON.stringify(list.slice(0, MAX_HISTORY)));
    } catch (e) { /* 忽略存储异常 */ }
  }

  function renderHistoryModal() {
    const list = getHistory();
    const countText = $('#historyCountText');
    if (countText) countText.textContent = `共抽签 ${list.length} 次`;
    if (!list.length) {
      historyList.innerHTML = '<div class="his-empty text-center py-12 text-amber-200/50 text-sm tracking-widest">今日尚未抽签，快摇一筒盛京烟火吧。</div>';
      return;
    }
    historyList.innerHTML = list.map((entry) => `
      <button type="button" class="his-row flex items-center justify-between p-3.5 rounded-xl bg-[#180a0a]/65 border border-amber-500/20" data-fid="${Number(entry.id) || 0}" aria-label="查看 ${esc(entry.name || '')} 的签文">
        <div class="text-left">
          <div class="flex items-center gap-2">
            <span class="seal-stamp px-1.5 py-0.5 text-[10px]">${esc(entry.level || '')}</span>
            <span class="font-bold text-[#f4e6cb] text-base">${esc(entry.name || '')}</span>
          </div>
          <div class="text-xs text-amber-200/55 mt-1">${esc(entry.num || '')}${entry.category ? ' · ' + esc(entry.category) : ''}</div>
        </div>
        <span class="text-xs text-[#a89070] whitespace-nowrap">${esc(entry.time || '')}</span>
      </button>`).join('');
  }

  /* ---------- 8. 全部食签图鉴 ---------- */
  function renderAllModal() {
    allGrid.innerHTML = FORTUNES.map((item) => `
      <button type="button" class="text-left p-4 rounded-xl bg-[#1b0c0c]/75 border border-amber-500/20 hover:border-amber-400/60 hover:bg-[#2a1211] transition flex flex-col justify-between gap-2" data-fid="${item.id}" aria-label="${esc(item.num + ' ' + item.level + '：' + item.name)}，点击看签文">
        <div>
          <div class="flex items-center justify-between mb-1.5">
            <span class="text-[11px] text-amber-300/80 tracking-widest">${esc(item.num)}</span>
            <span class="seal-stamp px-1.5 py-0.5 text-[10px]">${esc(item.level)}</span>
          </div>
          <h4 class="text-lg font-bold text-[#f6e7c5]">${esc(item.name)}</h4>
          <p class="text-xs text-[#cbb694] mt-1 leading-relaxed line-clamp-2">${esc(item.poem[0] + '，' + item.poem[1])}。</p>
        </div>
        <div class="flex items-center justify-between pt-2 border-t border-amber-500/10 text-[11px] text-amber-200/55">
          <span>${esc(item.category)}</span>
          <span>点击看签文 →</span>
        </div>
      </button>`).join('');
  }

  /* ---------- 9. 复制签文 ---------- */
  function fallbackCopy(text) {
    try {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.cssText = 'position:fixed;left:-9999px;top:0;opacity:0;';
      document.body.appendChild(ta);
      ta.select();
      ta.setSelectionRange(0, ta.value.length);
      const ok = document.execCommand('copy');
      document.body.removeChild(ta);
      return !!ok;
    } catch (e) { return false; }
  }

  function copyCurrentFortune() {
    if (!currentFortune) return;
    const f = currentFortune;
    const text = `【盛京食签 · ${f.level}】\n${f.num}：${f.name}\n\n${f.poem.join('，')}。\n\n【食法】${f.tip}\n【去处】${f.place}\n—— 一筒盛京烟火，半签人间值得`;
    const done = (ok) => {
      if (ok) {
        const btn = $('#copyResultBtn');
        if (btn) { btn.textContent = '已收下 ✓'; setTimeout(() => { if (btn) btn.textContent = '收下此签'; }, 2000); }
        showToast('已复制此签，快去沈阳开吃吧！');
      } else {
        showToast('复制失败，请长按或截图保存~');
      }
    };
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      navigator.clipboard.writeText(text).then(() => done(true)).catch(() => done(fallbackCopy(text)));
    } else {
      done(fallbackCopy(text));
    }
  }

  /* ---------- 10. 事件绑定 ---------- */
  categoryBar.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-cat]');
    if (!btn || isDrawing) return;
    currentCategory = btn.dataset.cat;
    renderCategories();
    statusHint.textContent = baseHint();
    const again = categoryBar.querySelector(`[data-cat="${CSS.escape ? CSS.escape(currentCategory) : currentCategory}"]`);
    if (again) again.focus({ preventScroll: true });
  });

  tubeWrap.addEventListener('click', triggerDraw);
  drawBtn.addEventListener('click', triggerDraw);
  $('#redrawBtn').addEventListener('click', triggerDraw);
  $('#copyResultBtn').addEventListener('click', copyCurrentFortune);

  // 翻牌：点击 / 键盘（Enter、Space）翻面
  const flipScene = $('#flipScene');
  if (flipScene) {
    flipScene.addEventListener('click', toggleFlip);
    flipScene.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        e.stopPropagation();
        toggleFlip();
      }
    });
  }

  soundToggle.addEventListener('click', () => {
    soundEnabled = !soundEnabled;
    try { localStorage.setItem(SOUND_KEY, soundEnabled ? '1' : '0'); } catch (e) { /* ignore */ }
    syncSoundUI();
    if (soundEnabled) playBambooClick(0, 1.1);
    showToast(soundEnabled ? '已开启竹签音效' : '已静音');
  });

  viewAllBtn.addEventListener('click', () => {
    renderAllModal();
    openModal(allModal, '#closeAllBtn');
  });

  historyBtn.addEventListener('click', () => {
    renderHistoryModal();
    openModal(historyModal, '#closeHistoryBtn');
  });

  allGrid.addEventListener('click', (e) => {
    const card = e.target.closest('[data-fid]');
    if (!card) return;
    const f = byId(card.dataset.fid);
    if (f) openResultModal(f, false);
  });

  historyList.addEventListener('click', (e) => {
    const row = e.target.closest('[data-fid]');
    if (!row) return;
    const f = byId(row.dataset.fid);
    if (f) openResultModal(f, false);
  });

  $('#clearHistoryBtn').addEventListener('click', () => {
    try { localStorage.removeItem(STORAGE_KEY); } catch (e) { /* ignore */ }
    renderHistoryModal();
    showToast('已清空历史抽签记录');
  });

  $('#closeResultBtn').addEventListener('click', () => closeActiveModal(true));
  $('#closeAllBtn').addEventListener('click', () => closeActiveModal(true));
  $('#closeHistoryBtn').addEventListener('click', () => closeActiveModal(true));

  [resultModal, allModal, historyModal].forEach((mask) => {
    mask.addEventListener('click', (e) => {
      if (e.target === mask) closeActiveModal(true);
    });
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && activeMask) {
      e.preventDefault();
      closeActiveModal(true);
      return;
    }
    if (e.key === 'Tab' && activeMask) {
      const list = focusables(activeMask);
      if (!list.length) return;
      const first = list[0];
      const last = list[list.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      return;
    }
    if (e.code === 'Space' && !e.repeat && !activeMask) {
      const t = e.target || {};
      const tag = (t.tagName || '').toLowerCase();
      if (/^(input|textarea|select|button|a)$/.test(tag) || t.isContentEditable) return;
      e.preventDefault();
      triggerDraw();
    }
  });

  /* ---------- 11. 启动 ---------- */
  $('#totalCount').textContent = String(FORTUNES.length);
  renderCategories();
  renderAllModal();
  syncSoundUI();
  statusHint.textContent = baseHint();

  // 深链：#lot-08 直接展开对应签文（不计入历史）
  function handleHash() {
    const m = (location.hash || '').match(/^#lot-(\d{1,2})$/);
    if (!m) return;
    const f = byId(m[1]);
    if (f) setTimeout(() => openResultModal(f, false), 60);
  }
  handleHash();
  window.addEventListener('hashchange', handleHash);

  // 调试 / 扩展：window.SJFortune.lots / .draw() / .open(id)
  window.SJFortune = {
    lots: FORTUNES,
    current: () => currentFortune,
    draw: triggerDraw,
    open: (id) => { const f = byId(id); if (f) openResultModal(f, false); }
  };
})();
