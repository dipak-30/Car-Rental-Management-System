// ── API LAYER ──
const API_BASE = '';  // same origin, Java serves both

function getToken() { return localStorage.getItem('driveease_token'); }
function setToken(t) { localStorage.setItem('driveease_token', t); }
function clearToken() { localStorage.removeItem('driveease_token'); localStorage.removeItem('driveease_user'); }
function getUser() { try { return JSON.parse(localStorage.getItem('driveease_user')); } catch { return null; } }
function setUser(u) { localStorage.setItem('driveease_user', JSON.stringify(u)); }

async function apiFetch(path, method = 'GET', body = null) {
  const headers = { 'Content-Type': 'application/json' };
  const token = getToken();
  if (token) headers['Authorization'] = 'Bearer ' + token;
  const opts = { method, headers };
  if (body) opts.body = JSON.stringify(body);
  const res = await fetch(API_BASE + path, opts);
  const json = await res.json();
  return { ok: res.ok, status: res.status, data: json };
}

// ── AUTH ──
async function apiLogin(id, password) {
  return apiFetch('/api/auth/login', 'POST', { id, password });
}
async function apiRegister(id, name, password, phone) {
  return apiFetch('/api/auth/register', 'POST', { id, name, password, phone });
}
async function apiLogout() {
  return apiFetch('/api/auth/logout', 'POST');
}

// ── CARS ──
async function apiGetCars(params = {}) {
  let q = Object.keys(params).map(k => k + '=' + params[k]).join('&');
  return apiFetch('/api/cars' + (q ? '?' + q : ''));
}
async function apiAddCar(data) { return apiFetch('/api/cars', 'POST', data); }
async function apiUpdateCar(id, data) { return apiFetch('/api/cars/' + id, 'PUT', data); }
async function apiDeleteCar(id) { return apiFetch('/api/cars/' + id, 'DELETE'); }

// ── BOOKINGS ──
async function apiGetBookings() { return apiFetch('/api/bookings'); }
async function apiCreateBooking(data) { return apiFetch('/api/bookings', 'POST', data); }
async function apiCancelBooking(id) { return apiFetch('/api/bookings/' + id + '/cancel', 'PUT'); }
async function apiCompleteBooking(id) { return apiFetch('/api/bookings/' + id + '/complete', 'PUT'); }
async function apiExtendBooking(id, extraHours) { return apiFetch('/api/bookings/' + id + '/extend', 'PUT', { extraHours }); }
async function apiUpdateDestination(id, destination) { return apiFetch('/api/bookings/' + id + '/destination', 'PUT', { destination }); }
