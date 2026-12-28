/* ==========================================================================
   login.js —— 登录页（纯前端演示，不联网、不上传）
   校验规则：昵称 2–12 位；密码不少于 6 位。
   登录成功写入 localStorage 的 sj_user，nav.js 读取后会在导航栏显示昵称。
   ========================================================================== */
(function () {
  'use strict';

  const box = document.getElementById('authForm');
  if (!box) return;
  const form = document.getElementById('loginForm');
  const nameInput = document.getElementById('loginName');
  const passInput = document.getElementById('loginPass');
  const remember = document.getElementById('rememberMe');
  const toggleBtn = document.getElementById('passToggle');
  const submitBtn = document.getElementById('loginSubmit');
  const welcomeName = document.getElementById('welcomeName');
  const welcomeDate = document.getElementById('welcomeDate');
  const logoutBtn = document.getElementById('logoutBtn');
  const nameField = nameInput.closest('.field');
  const passField = passInput.closest('.field');
  const nameMsg = document.getElementById('nameMsg');
  const passMsg = document.getElementById('passMsg');
  const SJ = window.SJ || {};

  function fmtDate(ts) {
    const d = new Date(ts || Date.now());
    return `${d.getFullYear()} 年 ${d.getMonth() + 1} 月 ${d.getDate()} 日`;
  }

  /* 已登录：直接展示“通行文牒” */
  function showWelcome(user) {
    box.classList.add('logged');
    if (welcomeName) welcomeName.textContent = user.name;
    if (welcomeDate) welcomeDate.textContent = fmtDate(user.at);
    setTimeout(() => { const b = document.getElementById('welcomeHome'); if (b) b.focus({ preventScroll: true }); }, 50);
  }

  const existing = SJ.getUser ? SJ.getUser() : null;
  if (existing && existing.name) showWelcome(existing);

  // 记住上次昵称（仅本机）
  try {
    const last = localStorage.getItem('sj_last_name');
    if (last && !existing) { nameInput.value = last; remember.checked = true; }
  } catch (e) { /* ignore */ }

  /* 清除单个字段错误 */
  function setError(field, msgEl, text) {
    field.classList.toggle('is-error', !!text);
    msgEl.textContent = text || '';
    const input = field.querySelector('input');
    input.setAttribute('aria-invalid', text ? 'true' : 'false');
  }
  nameInput.addEventListener('input', () => setError(nameField, nameMsg, ''));
  passInput.addEventListener('input', () => setError(passField, passMsg, ''));

  /* 显示 / 隐藏密码 */
  toggleBtn.addEventListener('click', () => {
    const show = passInput.type === 'password';
    passInput.type = show ? 'text' : 'password';
    toggleBtn.textContent = show ? '隐藏' : '显示';
    toggleBtn.setAttribute('aria-label', show ? '隐藏密码' : '显示密码');
    passInput.focus();
  });

  /* 提交校验 */
  function validate() {
    let ok = true;
    const name = nameInput.value.trim();
    const pass = passInput.value;
    if (name.length < 2 || name.length > 12) {
      setError(nameField, nameMsg, '昵称需要 2–12 个字符（中文、字母、数字均可）'); ok = false;
    }
    if (pass.length < 6) {
      setError(passField, passMsg, '密码至少 6 位，可以是任意字符'); ok = false;
    }
    return ok;
  }

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    if (!validate()) {
      (nameField.classList.contains('is-error') ? nameInput : passInput).focus();
      return;
    }
    const name = nameInput.value.trim();
    submitBtn.disabled = true;
    submitBtn.innerHTML = '<span>验牒入城中…</span>';
    setTimeout(() => {
      const user = { name, at: Date.now() };
      if (SJ.setUser) SJ.setUser(user); else localStorage.setItem('sj_user', JSON.stringify(user));
      try { if (remember.checked) localStorage.setItem('sj_last_name', name); else localStorage.removeItem('sj_last_name'); } catch (err) { /* ignore */ }
      submitBtn.innerHTML = '<span>入城成功，正在前往盛京…</span>';
      if (SJ.toast) SJ.toast(`欢迎入城，${name}`);
      setTimeout(() => { location.href = 'index.html'; }, 900);
    }, 780);
  });

  /* 退出登录 */
  if (logoutBtn) {
    logoutBtn.addEventListener('click', () => {
      if (SJ.clearUser) SJ.clearUser(); else localStorage.removeItem('sj_user');
      box.classList.remove('logged');
      form.reset();
      passInput.type = 'password';
      toggleBtn.textContent = '显示';
      submitBtn.disabled = false;
      submitBtn.innerHTML = '<span>入城 · 登录</span><span class="arr" aria-hidden="true">→</span>';
      setError(nameField, nameMsg, '');
      setError(passField, passMsg, '');
      if (SJ.toast) SJ.toast('已退出登录，文牒已收回');
      setTimeout(() => nameInput.focus(), 60);
    });
  }
})();
