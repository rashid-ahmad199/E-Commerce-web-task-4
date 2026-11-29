if (requireAuth()) load();

async function load() {
  const box = document.getElementById('ordersBox');
  try {
    const orders = await api('/orders/mine');
    if (!orders.length) { box.innerHTML = '<p class="muted">No orders yet. <a href="/index.html">Start shopping</a></p>'; return; }
    box.innerHTML = `<div class="card table-wrap"><table><thead><tr><th>Order</th><th>Date</th><th>Items</th><th>Total</th><th>Status</th><th></th></tr></thead><tbody>` +
      orders.map(o => `<tr><td>#${esc(o._id.slice(-6))}</td><td>${fmtDate(o.createdAt)}</td><td>${o.items.map(i => esc(i.name) + ' ×' + i.qty).join(', ')}</td>
      <td>${money(o.total)}</td><td><span class="status s-${esc(o.status)}">${esc(o.status)}</span></td>
      <td>${o.status === 'Paid' ? `<button class="btn danger sm" onclick="cancelOrder('${o._id}')">Cancel</button>` : ''}</td></tr>`).join('') + '</tbody></table></div>';
  } catch (e) { box.innerHTML = `<p class="error show">${esc(e.message)}</p>`; }
}

async function cancelOrder(id) {
  if (!confirm('Cancel this order?')) return;
  try { await api(`/orders/${id}/cancel`, { method: 'PUT' }); toast('Order cancelled'); load(); } catch (e) { toast(e.message); }
}
