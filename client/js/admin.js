if (!requireAuth('admin')) throw new Error('not authorised');
const $ = (s) => document.querySelector(s);
const tabs = ['dashboard', 'products', 'orders', 'users'];
let pPage = 1; const pMap = {};

function show(tab) {
  tabs.forEach(t => { $('#tab-' + t).style.display = t === tab ? '' : 'none'; $('#btn-' + t).classList.toggle('active', t === tab); });
  ({ dashboard: loadStats, products: loadProducts, orders: loadOrders, users: loadUsers })[tab]();
}

async function loadStats() {
  try {
    const s = await api('/admin/stats');
    $('#stats').innerHTML = [['Revenue', money(s.revenue)], ['Orders', s.orders], ['Products', s.products], ['Customers', s.users]]
      .map(([l, v]) => `<div class="card stat"><div class="muted">${l}</div><div class="num">${v}</div></div>`).join('');
    $('#recent').innerHTML = s.recent.length ? s.recent.map(o => `<tr><td>#${esc(o._id.slice(-6))}</td><td>${esc(o.user ? o.user.name : 'Deleted user')}</td><td>${money(o.total)}</td><td><span class="status s-${esc(o.status)}">${esc(o.status)}</span></td></tr>`).join('') : '<tr><td colspan="4" class="muted">No orders yet</td></tr>';
    $('#low').innerHTML = s.lowStock.length ? s.lowStock.map(p => `<tr><td>${esc(p.name)}</td><td class="${p.stock === 0 ? 'stock-out' : 'stock-low'}">${p.stock}</td></tr>`).join('') : '<tr><td colspan="2" class="muted">All stocked</td></tr>';
    $('#byStatus').innerHTML = s.byStatus.map(x => `<span class="status s-${esc(x._id)}" style="margin-right:8px">${esc(x._id)}: ${x.count}</span>`).join('') || '<span class="muted">No orders yet</span>';
  } catch (e) { toast(e.message); }
}

async function loadProducts() {
  const p = new URLSearchParams({ page: pPage, limit: 8, sort: 'newest' });
  const q = $('#pq').value.trim(); if (q) p.set('q', q);
  try {
    const d = await api('/products?' + p);
    d.products.forEach(x => (pMap[x._id] = x));
    $('#ptable').innerHTML = d.products.map(x => `<tr><td>${esc(x.name)}</td><td>${esc(x.category)}</td><td>${money(x.price)}</td><td class="${x.stock <= 5 ? 'stock-low' : ''}">${x.stock}</td>
      <td><button class="btn sec sm" onclick="editProduct('${x._id}')">Edit</button> <button class="btn danger sm" onclick="delProduct('${x._id}')">Delete</button></td></tr>`).join('') || '<tr><td colspan="5" class="muted">No products</td></tr>';
    $('#pInfo').textContent = `Page ${d.page} of ${d.pages}`;
    $('#pPrev').disabled = d.page <= 1; $('#pNext').disabled = d.page >= d.pages;
  } catch (e) { toast(e.message); }
}

function openForm(p) {
  const f = $('#pform'); f.reset(); $('#pError').classList.remove('show');
  f.id.value = p ? p._id : ''; $('#dlgTitle').textContent = p ? 'Edit Product' : 'Add Product';
  if (p) ['name', 'category', 'price', 'stock', 'image', 'description'].forEach(k => (f[k].value = p[k] ?? ''));
  $('#pdlg').showModal();
}
function editProduct(id) { openForm(pMap[id]); }
async function delProduct(id) {
  if (!confirm('Delete this product?')) return;
  try { await api('/products/' + id, { method: 'DELETE' }); toast('Product deleted'); loadProducts(); } catch (e) { toast(e.message); }
}
$('#pform').addEventListener('submit', async (e) => {
  e.preventDefault();
  const f = Object.fromEntries(new FormData(e.target)); const id = f.id; delete f.id;
  try {
    await api(id ? '/products/' + id : '/products', { method: id ? 'PUT' : 'POST', body: f });
    $('#pdlg').close(); toast(id ? 'Product updated' : 'Product created'); loadProducts();
  } catch (ex) { $('#pError').textContent = ex.message; $('#pError').classList.add('show'); }
});

async function loadOrders() {
  const st = $('#ostatus').value;
  try {
    const orders = await api('/admin/orders' + (st ? '?status=' + encodeURIComponent(st) : ''));
    $('#otable').innerHTML = orders.map(o => `<tr><td>#${esc(o._id.slice(-6))}</td><td>${esc(o.user ? o.user.name : 'Deleted user')}</td><td>${o.items.map(i => esc(i.name) + ' ×' + i.qty).join(', ')}</td><td>${money(o.total)}</td><td>${fmtDate(o.createdAt)}</td>
      <td><select onchange="setStatus('${o._id}',this.value)">${['Paid', 'Shipped', 'Delivered', 'Cancelled'].map(s => `<option ${s === o.status ? 'selected' : ''}>${s}</option>`).join('')}</select></td></tr>`).join('') || '<tr><td colspan="6" class="muted">No orders</td></tr>';
  } catch (e) { toast(e.message); }
}
async function setStatus(id, status) {
  try { await api('/admin/orders/' + id, { method: 'PUT', body: { status } }); toast('Status updated'); } catch (e) { toast(e.message); loadOrders(); }
}

async function loadUsers() {
  try {
    const users = await api('/admin/users');
    $('#utable').innerHTML = users.map(u => `<tr><td>${esc(u.name)}</td><td>${esc(u.email)}</td><td>${esc(u.role)}</td><td>${new Date(u.createdAt).toLocaleDateString()}</td>
      <td>${u.email === store.user.email ? '' : `<button class="btn danger sm" onclick="delUser('${u._id}')">Delete</button>`}</td></tr>`).join('');
  } catch (e) { toast(e.message); }
}
async function delUser(id) {
  if (!confirm('Delete this user?')) return;
  try { await api('/admin/users/' + id, { method: 'DELETE' }); toast('User deleted'); loadUsers(); } catch (e) { toast(e.message); }
}

async function exportCSV(kind) {
  try {
    const blob = await api(`/admin/export/${kind}.csv`, { blob: true });
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = kind + '.csv'; a.click(); URL.revokeObjectURL(a.href);
  } catch (e) { toast(e.message); }
}

let t; $('#pq').addEventListener('input', () => { clearTimeout(t); t = setTimeout(() => { pPage = 1; loadProducts(); }, 300); });
$('#pPrev').onclick = () => { pPage--; loadProducts(); };
$('#pNext').onclick = () => { pPage++; loadProducts(); };
$('#ostatus').addEventListener('change', loadOrders);
show('dashboard');
