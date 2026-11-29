const PLACEHOLDER = 'data:image/svg+xml;utf8,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="400" height="300"><rect width="400" height="300" fill="#eef0f6"/><text x="200" y="160" font-size="22" text-anchor="middle" fill="#9ca3af" font-family="Arial">No image</text></svg>');

const store = {
  get token() { return localStorage.getItem('token'); },
  get user() { try { return JSON.parse(localStorage.getItem('user')); } catch (e) { return null; } },
  set(t, u) { localStorage.setItem('token', t); localStorage.setItem('user', JSON.stringify(u)); },
  clear() { localStorage.removeItem('token'); localStorage.removeItem('user'); }
};

const cart = {
  get() { try { return JSON.parse(localStorage.getItem('cart')) || []; } catch (e) { return []; } },
  save(c) { localStorage.setItem('cart', JSON.stringify(c)); renderNav(); },
  add(p) {
    const c = this.get(); const i = c.find(x => x.id === p._id);
    if (i) i.qty = Math.min(i.qty + 1, p.stock); else c.push({ id: p._id, name: p.name, price: p.price, image: p.image, stock: p.stock, qty: 1 });
    this.save(c);
  },
  clear() { this.save([]); },
  count() { return this.get().reduce((n, i) => n + i.qty, 0); }
};

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const money = (n) => '$' + Number(n).toFixed(2);
const fmtDate = (d) => new Date(d).toLocaleString();

async function api(path, opts = {}) {
  const headers = { 'Content-Type': 'application/json' };
  if (store.token) headers.Authorization = 'Bearer ' + store.token;
  const res = await fetch('/api' + path, { method: opts.method || 'GET', headers, body: opts.body ? JSON.stringify(opts.body) : undefined });
  if (opts.blob) { if (!res.ok) throw new Error('Download failed'); return res.blob(); }
  const data = await res.json().catch(() => ({}));
  if (res.status === 401 && store.token) { store.clear(); location.href = '/login.html'; }
  if (!res.ok) throw new Error(data.message || 'Something went wrong');
  return data;
}

function toast(msg) {
  let t = document.getElementById('toast');
  if (!t) { t = document.createElement('div'); t.id = 'toast'; document.body.appendChild(t); }
  t.textContent = msg; t.style.display = 'block';
  clearTimeout(t._h); t._h = setTimeout(() => (t.style.display = 'none'), 2500);
}

// Client-side route protection (the server enforces the same rules on every API call)
function requireAuth(role) {
  const u = store.user;
  if (!store.token || !u) { location.href = '/login.html?next=' + encodeURIComponent(location.pathname); return false; }
  if (role && u.role !== role) { location.href = '/index.html'; return false; }
  return true;
}

function logout() { store.clear(); location.href = '/login.html'; }

function renderNav() {
  const el = document.getElementById('nav'); if (!el) return;
  const u = store.user; const here = location.pathname.split('/').pop() || 'index.html';
  const a = (href, label) => `<a href="/${href}" class="${here === href ? 'active' : ''}">${label}</a>`;
  el.className = 'nav';
  el.innerHTML = `<div class="nav-inner"><a class="brand" href="/index.html">ShopSphere</a><div class="nav-links">
    ${a('index.html', 'Shop')}
    ${a('cart.html', 'Cart<span class="badge">' + cart.count() + '</span>')}
    ${u ? a('orders.html', 'My Orders') : ''}
    ${u && u.role === 'admin' ? a('admin.html', 'Admin') : ''}
    ${u ? `<span class="muted">Hi, ${esc(u.name)}</span><button class="link" onclick="logout()">Logout</button>` : a('login.html', 'Login') + a('register.html', 'Register')}
  </div></div>`;
}
document.addEventListener('DOMContentLoaded', renderNav);
