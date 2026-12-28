/* ==========================================================================
   bath.js —— 洗浴文化页交互
   1) 洗大澡四步 Tab（支持方向键 / Home / End）
   2) 搓澡沟通小抄生成与复制
   3) 入场核对清单（localStorage 记忆）
   ========================================================================== */
(function () {
  'use strict';

  /* ---------- 1. 洗大澡流程切换 ---------- */
  const tabs = Array.from(document.querySelectorAll('.ritual-tab'));
  const panes = Array.from(document.querySelectorAll('.ritual-pane'));
  const bar = document.getElementById('ritualBar');

  function selectStep(index, focusTab) {
    if (!tabs.length || !panes[index]) return;
    tabs.forEach((tab, i) => {
      const active = i === index;
      tab.classList.toggle('is-active', active);
      tab.setAttribute('aria-selected', String(active));
      tab.tabIndex = active ? 0 : -1;
    });
    panes.forEach((pane, i) => { pane.hidden = i !== index; });
    if (bar) bar.style.width = ((index + 1) / panes.length * 100) + '%';
    if (focusTab) tabs[index].focus();
  }

  tabs.forEach((tab, i) => {
    tab.addEventListener('click', () => selectStep(i, false));
    tab.addEventListener('keydown', (e) => {
      let next = null;
      if (e.key === 'ArrowDown' || e.key === 'ArrowRight') next = (i + 1) % tabs.length;
      else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') next = (i - 1 + tabs.length) % tabs.length;
      else if (e.key === 'Home') next = 0;
      else if (e.key === 'End') next = tabs.length - 1;
      if (next !== null) { e.preventDefault(); selectStep(next, true); }
    });
  });

  /* ---------- 2. 搓澡沟通小抄 ---------- */
  const state = { strength: 'gentle', tool: 'towel', extra: 'basic', first: true };
  const TEXT = {
    strength: {
      gentle: { short: '轻柔力度', line: '力度先轻一点，让我慢慢适应' },
      medium: { short: '适中力度', line: '力度适中偏舒服就好' },
      deep: { short: '传统渗透', line: '可以按传统手法稍用力，但别超过我的承受度' }
    },
    tool: {
      towel: { short: '柔和毛巾', line: '我想先用毛巾试试，柔和一些' },
      mitt: { short: '经典澡巾', line: '我想试试经典澡巾' },
      any: { short: '师傅选工具', line: '工具听您根据我的皮肤状态推荐' }
    },
    extra: {
      basic: { short: '基础净搓', line: '我这次做基础搓澡就好，不额外加护理项目' },
      milk: { short: '了解奶浴', line: '我想了解一下奶浴护理，麻烦先说明价格和时长，确认后我再决定' },
      salt: { short: '了解盐浴', line: '我想了解一下盐浴护理，麻烦先说明价格和时长，确认后我再决定' }
    }
  };

  const output = document.getElementById('phraseOutput');
  const summary = document.getElementById('phraseSummary');
  const copyBtn = document.getElementById('copyPhraseBtn');
  const firstCheck = document.getElementById('firstTimeCheck');

  function buildPhrase() {
    const s = TEXT.strength[state.strength];
    const t = TEXT.tool[state.tool];
    const x = TEXT.extra[state.extra];
    const firstPart = state.first ? '我是第一次搓澡，有点拿不准流程，麻烦您多提醒；' : '';
    return '“师傅您好！' + firstPart + t.line + '，' + s.line + '；' + x.line + '。过程里要是疼或者不舒服我会随时跟您说，谢谢您啦！”';
  }

  function renderPhrase() {
    if (!output || !summary) return;
    output.textContent = buildPhrase();
    summary.textContent = TEXT.tool[state.tool].short + ' · ' + TEXT.strength[state.strength].short + ' · ' + TEXT.extra[state.extra].short;
    copyBtn.dataset.copied = '';
    copyBtn.textContent = '复制这句话';
  }

  document.querySelectorAll('.choice-group').forEach((group) => {
    const key = group.dataset.key;
    const buttons = Array.from(group.querySelectorAll('button[data-value]'));
    buttons.forEach((btn) => {
      btn.addEventListener('click', () => {
        state[key] = btn.dataset.value;
        buttons.forEach((b) => {
          const on = b === btn;
          b.classList.toggle('is-active', on);
          b.setAttribute('aria-pressed', String(on));
        });
        renderPhrase();
      });
    });
  });

  if (firstCheck) {
    firstCheck.addEventListener('change', () => { state.first = firstCheck.checked; renderPhrase(); });
  }

  async function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return;
    }
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(ta);
    if (!ok) throw new Error('copy failed');
  }

  if (copyBtn) {
    copyBtn.addEventListener('click', async () => {
      const plain = output.textContent.replace(/[“”]/g, '');
      try {
        await copyText(plain);
        copyBtn.textContent = '已复制 ✓';
        copyBtn.dataset.copied = '1';
        if (window.SJ && typeof window.SJ.toast === 'function') window.SJ.toast('搓澡沟通小抄已复制，去澡堂直接照着说');
      } catch (e) {
        copyBtn.textContent = '请长按上方文字复制';
        if (window.SJ && typeof window.SJ.toast === 'function') window.SJ.toast('自动复制未成功，可以直接选中上方文字复制');
      }
    });
  }

  /* ---------- 3. 入场核对清单 ---------- */
  const STORE_KEY = 'sj_bath_check_v1';
  const checks = Array.from(document.querySelectorAll('[data-bath-check]'));
  const checkText = document.getElementById('bathCheckText');
  const checkBar = document.getElementById('bathCheckBar');
  const resetBtn = document.getElementById('bathCheckReset');

  function loadChecks() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORE_KEY) || '[]');
      if (Array.isArray(saved)) checks.forEach((c) => { c.checked = saved.indexOf(c.value) !== -1; });
    } catch (e) { /* 隐私模式下忽略 */ }
  }

  function syncChecks(save) {
    const values = checks.filter((c) => c.checked).map((c) => c.value);
    if (checkText) checkText.textContent = '已完成 ' + values.length + ' / ' + checks.length;
    if (checkBar) checkBar.style.width = (checks.length ? values.length / checks.length * 100 : 0) + '%';
    if (save) {
      try { localStorage.setItem(STORE_KEY, JSON.stringify(values)); } catch (e) { /* ignore */ }
    }
  }

  if (checks.length) {
    loadChecks();
    syncChecks(false);
    checks.forEach((c) => c.addEventListener('change', () => syncChecks(true)));
    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        checks.forEach((c) => { c.checked = false; });
        syncChecks(true);
      });
    }
  }
})();
