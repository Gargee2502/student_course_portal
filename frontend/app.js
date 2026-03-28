const API = 'http://localhost:5000/api';

function getToken()   { return localStorage.getItem('token'); }
function getStudent() {
  try { return JSON.parse(localStorage.getItem('student') || '{}'); }
  catch { return {}; }
}

function doLogout() {
  localStorage.removeItem('token');
  localStorage.removeItem('student');
  window.location.href = 'index.html';
}

function requireLogin() {
  if (!getToken()) { window.location.href = 'index.html'; return false; }
  return true;
}

async function api(path, opts = {}) {
  const token = getToken();
  const headers = { 'Content-Type': 'application/json' };
  if (token) headers['Authorization'] = 'Bearer ' + token;

  const res  = await fetch(API + path, { ...opts, headers: { ...headers, ...opts.headers } });
  const data = await res.json();

  if (res.status === 401) {
    doLogout();
    throw new Error('Session expired');
  }
  return { ok: res.ok, status: res.status, data };
}

function setupNavbar() {
  const s = getStudent();
  if (!s.name) return;
  const el = document.getElementById('navAvatar');
  const nm = document.getElementById('navName');
  if (el) el.textContent = s.name.charAt(0).toUpperCase();
  if (nm) nm.textContent = s.name;
}

function showAlert(id, msg, type = 'danger') {
  const el = document.getElementById(id);
  if (!el) return;
  el.className     = 'alert alert-' + type;
  el.textContent   = msg;
  el.style.display = 'flex';
  setTimeout(() => { el.style.display = 'none'; }, 5000);
}

function switchTab(tab) {
  document.getElementById('tabLogin').classList.toggle('active',    tab === 'login');
  document.getElementById('tabRegister').classList.toggle('active', tab === 'register');
  document.getElementById('loginForm').classList.toggle('active',    tab === 'login');
  document.getElementById('registerForm').classList.toggle('active', tab === 'register');
  document.getElementById('alertBox').style.display = 'none';
}

function setErr(id, msg) {
  const el = document.getElementById(id);
  if (el) el.textContent = msg;
}
function clearErr(id) { setErr(id, ''); }
function markInput(id, hasErr) {
  const el = document.getElementById(id);
  if (el) el.classList.toggle('is-error', hasErr);
}

async function doLogin(e) {
  e.preventDefault();
  clearErr('loginEmailErr'); clearErr('loginPwdErr');
  markInput('loginEmail', false); markInput('loginPwd', false);

  const email = document.getElementById('loginEmail').value.trim();
  const pwd   = document.getElementById('loginPwd').value;
  let ok = true;

  if (!email || !/\S+@\S+\.\S+/.test(email)) {
    setErr('loginEmailErr', 'Enter a valid email.');
    markInput('loginEmail', true); ok = false;
  }
  if (!pwd) {
    setErr('loginPwdErr', 'Password is required.');
    markInput('loginPwd', true); ok = false;
  }
  if (!ok) return;

  const btn = document.getElementById('loginBtn');
  btn.disabled = true; btn.textContent = 'Logging in...';

  try {
    const { ok: success, data } = await api('/auth/login', {
      method: 'POST',
      body:   JSON.stringify({ email, password: pwd }),
    });

    if (!success) {
      showAlert('alertBox', data.message || 'Login failed.');
      return;
    }

    localStorage.setItem('token',   data.token);
    localStorage.setItem('student', JSON.stringify(data.student));
    window.location.href = 'dashboard.html';

  } catch (err) {
    showAlert('alertBox', 'Cannot connect to server.');
  } finally {
    btn.disabled = false; btn.textContent = 'Login';
  }
}

async function doRegister(e) {
  e.preventDefault();
  ['regNameErr','regEmailErr','regPwdErr'].forEach(clearErr);
  ['regName','regEmail','regPwd'].forEach(id => markInput(id, false));

  const name  = document.getElementById('regName').value.trim();
  const email = document.getElementById('regEmail').value.trim();
  const pwd   = document.getElementById('regPwd').value;
  const dept  = document.getElementById('regDept').value;
  const sem   = document.getElementById('regSem').value;
  let ok = true;

  if (!name || name.length < 2) {
    setErr('regNameErr', 'Name must be at least 2 characters.');
    markInput('regName', true); ok = false;
  }
  if (!email || !/\S+@\S+\.\S+/.test(email)) {
    setErr('regEmailErr', 'Enter a valid email.');
    markInput('regEmail', true); ok = false;
  }
  if (!pwd || pwd.length < 6) {
    setErr('regPwdErr', 'Password must be at least 6 characters.');
    markInput('regPwd', true); ok = false;
  }
  if (!ok) return;

  const btn = document.getElementById('registerBtn');
  btn.disabled = true; btn.textContent = 'Creating...';

  try {
    const { ok: success, data } = await api('/auth/register', {
      method: 'POST',
      body:   JSON.stringify({ name, email, password: pwd, department: dept, semester: Number(sem) }),
    });

    if (!success) {
      showAlert('alertBox', data.message || 'Registration failed.');
      return;
    }

    localStorage.setItem('token',   data.token);
    localStorage.setItem('student', JSON.stringify(data.student));
    window.location.href = 'dashboard.html';

  } catch (err) {
    showAlert('alertBox', 'Cannot connect to server.');
  } finally {
    btn.disabled = false; btn.textContent = 'Create Account';
  }
}

if (document.getElementById('loginForm') && getToken()) {
  window.location.href = 'dashboard.html';
}

setupNavbar();