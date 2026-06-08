// ── CORE APP ──────────────────────────────────────────────────────
const EMOJIS = { SEDAN:'🚗', SUV:'🚙', HATCHBACK:'🚘', LUXURY:'🏎️', VAN:'🚐', PICKUP:'🛻' };

function showScreen(id) {
  document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
  document.getElementById('screen-' + id).classList.add('active');
  if (id === 'app') document.getElementById('screen-app').style.display = 'flex';
}

// ── TOAST ────────────────────────────────────────────────────────
function toast(msg, type = 'success') {
  const c = document.getElementById('toast-container');
  const t = document.createElement('div');
  t.className = 'toast toast-' + type;
  t.innerHTML = `<span>${type === 'success' ? '✓' : type === 'error' ? '✕' : 'i'}</span><span>${msg}</span>`;
  c.appendChild(t);
  setTimeout(() => { t.classList.add('toast-out'); setTimeout(() => t.remove(), 250); }, 2800);
}

// ── MODAL ────────────────────────────────────────────────────────
function openModal(title, html) {
  document.getElementById('modal-title').textContent = title;
  document.getElementById('modal-body').innerHTML = html;
  document.getElementById('modal-overlay').classList.add('open');
}
function closeModal() { document.getElementById('modal-overlay').classList.remove('open'); }
function closeModalOutside(e) { if (e.target.id === 'modal-overlay') closeModal(); }

// ── SIDEBAR TOGGLE (mobile) ──────────────────────────────────────
function toggleSidebar() {
  document.getElementById('sidebar').classList.toggle('open');
}

// ── AUTH: TOP-LEVEL TABS (Admin / Customer) ──────────────────────
function setRoleTab(role) {
  document.getElementById('tab-admin').classList.toggle('active',    role === 'admin');
  document.getElementById('tab-customer').classList.toggle('active', role === 'customer');
  document.getElementById('panel-admin').style.display    = role === 'admin'    ? 'block' : 'none';
  document.getElementById('panel-customer').style.display = role === 'customer' ? 'block' : 'none';
  clearAuthError();
}

// ── AUTH: CUSTOMER SUB-TABS (Login / Register) ───────────────────
function setCustTab(tab) {
  document.getElementById('subtab-login').classList.toggle('active',    tab === 'login');
  document.getElementById('subtab-register').classList.toggle('active', tab === 'register');
  document.getElementById('cust-login-form').style.display    = tab === 'login'    ? 'block' : 'none';
  document.getElementById('cust-register-form').style.display = tab === 'register' ? 'block' : 'none';
  clearAuthError();
}

function clearAuthError() {
  const el = document.getElementById('auth-error');
  el.style.display = 'none';
  el.textContent = '';
}
function showAuthError(msg) {
  const el = document.getElementById('auth-error');
  el.textContent = msg;
  el.style.display = 'block';
}

// ── ADMIN LOGIN ──────────────────────────────────────────────────
async function loginAdmin() {
  const id   = document.getElementById('admin-id').value.trim();
  const pass = document.getElementById('admin-pass').value;

  if (!id)   { showAuthError('Please enter your Admin ID.'); return; }
  if (!pass) { showAuthError('Please enter your password.'); return; }

  const res = await apiLogin(id, pass);

  if (!res.ok || !res.data.success) {
    showAuthError(res.data.message || 'Invalid Admin ID or password.');
    return;
  }
  if (res.data.user.role !== 'admin') {
    showAuthError('This account is not an admin account.');
    return;
  }

  setToken(res.data.token);
  setUser(res.data.user);
  enterApp(res.data.user);
}

// ── CUSTOMER LOGIN ────────────────────────────────────────────────
async function loginCustomer() {
  const id   = document.getElementById('clogin-id').value.trim();
  const pass = document.getElementById('clogin-pass').value;

  if (!id)   { showAuthError('Please enter your Customer ID.'); return; }
  if (!pass) { showAuthError('Please enter your password.'); return; }

  const res = await apiLogin(id, pass);

  if (!res.ok || !res.data.success) {
    showAuthError('Invalid Customer ID or password. New user? Click "New Account" above.');
    return;
  }
  if (res.data.user.role !== 'customer') {
    showAuthError('This ID belongs to an Admin account. Please use Admin Login.');
    return;
  }

  setToken(res.data.token);
  setUser(res.data.user);
  enterApp(res.data.user);
}

// ── CUSTOMER REGISTER ─────────────────────────────────────────────
async function registerCustomer() {
  const id    = document.getElementById('creg-id').value.trim();
  const name  = document.getElementById('creg-name').value.trim();
  const pass  = document.getElementById('creg-pass').value;
  const phone = document.getElementById('creg-phone').value.trim();

  if (!id)   { showAuthError('Please choose a Customer ID.'); return; }
  if (!name) { showAuthError('Please enter your full name.'); return; }
  if (!pass) { showAuthError('Please choose a password.'); return; }
  if (pass.length < 4) { showAuthError('Password must be at least 4 characters.'); return; }

  const res = await apiRegister(id, name, pass, phone);

  if (!res.ok || !res.data.success) {
    showAuthError(res.data.message || 'Registration failed. That ID may already be taken.');
    return;
  }

  setToken(res.data.token);
  setUser(res.data.user);
  enterApp(res.data.user);
}

// ── ENTER APP ─────────────────────────────────────────────────────
function enterApp(user) {
  document.getElementById('screen-auth').classList.remove('active');
  document.getElementById('screen-app').style.display = 'flex';
  document.getElementById('screen-app').classList.add('active');

  document.getElementById('sb-avatar').textContent    = user.name[0].toUpperCase();
  document.getElementById('sb-username').textContent  = user.name;
  document.getElementById('sb-role-label').textContent= user.role === 'admin' ? (user.shopName || 'Admin') : 'Customer';
  document.getElementById('sb-usersub').textContent   = user.role === 'admin' ? user.id : (user.phone || user.id);

  buildNav(user.role);

  if (user.role === 'admin') loadAdminPage('dashboard');
  else                        loadCustomerPage('browse');
}

// ── LOGOUT ────────────────────────────────────────────────────────
async function logout() {
  await apiLogout();
  clearToken();
  document.getElementById('screen-app').style.display = 'none';
  document.getElementById('screen-app').classList.remove('active');
  showScreen('auth');

  // Clear all form fields
  ['admin-id','admin-pass','clogin-id','clogin-pass',
   'creg-id','creg-name','creg-pass','creg-phone'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.value = '';
  });
  clearAuthError();

  // Reset tabs
  setRoleTab('admin');
  setCustTab('login');
}

// ── NAV ───────────────────────────────────────────────────────────
function buildNav(role) {
  const nav = document.getElementById('sidebar-nav');
  if (role === 'admin') {
    nav.innerHTML = `
      <div class="nav-section">Fleet</div>
      <div class="nav-item active" data-page="dashboard" onclick="loadAdminPage('dashboard')">${svgDash()} Dashboard</div>
      <div class="nav-item" data-page="fleet" onclick="loadAdminPage('fleet')">${svgCar()} Manage Fleet</div>
      <div class="nav-section">Operations</div>
      <div class="nav-item" data-page="bookings" onclick="loadAdminPage('bookings')">${svgBook()} Bookings</div>
      <div class="nav-item" data-page="revenue" onclick="loadAdminPage('revenue')">${svgRevenue()} Revenue</div>`;
  } else {
    nav.innerHTML = `
      <div class="nav-section">Cars</div>
      <div class="nav-item active" data-page="browse" onclick="loadCustomerPage('browse')">${svgCar()} Browse Cars</div>
      <div class="nav-section">My Account</div>
      <div class="nav-item" data-page="mybookings" onclick="loadCustomerPage('mybookings')">${svgBook()} My Bookings</div>`;
  }
}

function setActiveNav(page) {
  document.querySelectorAll('.nav-item').forEach(el => {
    el.classList.toggle('active', el.dataset.page === page);
  });
}

// ── HELPERS ───────────────────────────────────────────────────────
function setPage(title, actionsHtml = '') {
  document.getElementById('page-title').textContent  = title;
  document.getElementById('topbar-actions').innerHTML = actionsHtml;
}
function formatPrice(p) { return '₹' + parseFloat(p).toLocaleString('en-IN'); }
function badgeHtml(status) {
  const map = {
    AVAILABLE:'badge-available', BOOKED:'badge-booked', MAINTENANCE:'badge-maintenance',
    ACTIVE:'badge-active', COMPLETED:'badge-completed', CANCELLED:'badge-cancelled'
  };
  return `<span class="badge ${map[status]||''}">${status}</span>`;
}
function carEmoji(type) { return EMOJIS[type] || '🚗'; }

// ── SVG ICONS ─────────────────────────────────────────────────────
function svgDash()    { return `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z"/></svg>`; }
function svgCar()     { return `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M18.92 6.01C18.72 5.42 18.16 5 17.5 5h-11c-.66 0-1.21.42-1.42 1.01L3 12v8h18v-8l-2.08-5.99zM6.5 16c-.83 0-1.5-.67-1.5-1.5S5.67 13 6.5 13s1.5.67 1.5 1.5S7.33 16 6.5 16zm11 0c-.83 0-1.5-.67-1.5-1.5s.67-1.5 1.5-1.5 1.5.67 1.5 1.5-.67 1.5-1.5 1.5zM5 11l1.5-4.5h11L19 11H5z"/></svg>`; }
function svgBook()    { return `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M19 3h-1V1h-2v2H8V1H6v2H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm0 16H5V8h14v11zM7 10h5v5H7z"/></svg>`; }
function svgRevenue() { return `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M11.8 10.9c-2.27-.59-3-1.2-3-2.15 0-1.09 1.01-1.85 2.7-1.85 1.78 0 2.44.85 2.5 2.1h2.21c-.07-1.72-1.12-3.3-3.21-3.81V3h-3v2.16c-1.94.42-3.5 1.68-3.5 3.61 0 2.31 1.91 3.46 4.7 4.13 2.5.6 3 1.48 3 2.41 0 .69-.49 1.79-2.7 1.79-2.06 0-2.87-.92-2.98-2.1h-2.2c.12 2.19 1.76 3.42 3.68 3.83V21h3v-2.15c1.95-.37 3.5-1.5 3.5-3.55 0-2.84-2.43-3.81-4.7-4.4z"/></svg>`; }

// ── RESTORE SESSION ON PAGE LOAD ──────────────────────────────────
window.addEventListener('DOMContentLoaded', () => {
  const user  = getUser();
  const token = getToken();
  if (user && token) enterApp(user);
  else {
    // Make sure default state is correct
    setRoleTab('admin');
    setCustTab('login');
  }
});
