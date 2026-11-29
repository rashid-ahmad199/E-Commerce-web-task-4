const $ = (s) => document.querySelector(s);

function render() {
  const items = cart.get();
  if (!items.length) { $('#cartBox').innerHTML = '<p class="muted">Your cart is empty. <a href="/index.html">Continue shopping</a></p>'; $('#checkoutCard').style.display = 'none'; return; }
  $('#checkoutCard').style.display = '';
  $('#cartBox').innerHTML = items.map(i => `<div class="cart-row"><img src="${esc(i.image) || PLACEHOLDER}" alt="" onerror="this.onerror=null;this.src=PLACEHOLDER">
    <div class="grow"><strong>${esc(i.name)}</strong><div class="muted">${money(i.price)} each</div></div>
    <div class="qty"><button class="btn sec sm" onclick="change('${i.id}',-1)">−</button><span>${i.qty}</span><button class="btn sec sm" onclick="change('${i.id}',1)">+</button></div>
    <strong>${money(i.price * i.qty)}</strong><button class="btn danger sm" onclick="removeItem('${i.id}')">Remove</button></div>`).join('')
    + `<h2 style="text-align:right;margin-top:16px">Total: ${money(items.reduce((s, i) => s + i.price * i.qty, 0))}</h2>`;
}
function change(id, d) { const c = cart.get(); const i = c.find(x => x.id === id); i.qty = Math.max(1, Math.min(i.qty + d, i.stock)); cart.save(c); render(); }
function removeItem(id) { cart.save(cart.get().filter(i => i.id !== id)); render(); }

$('#checkoutForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const err = $('#error'); err.classList.remove('show');
  if (!store.token) return (location.href = '/login.html?next=/cart.html');
  const f = Object.fromEntries(new FormData(e.target));
  const btn = e.target.querySelector('button'); btn.disabled = true;
  try {
    await api('/orders', { method: 'POST', body: {
      items: cart.get().map(i => ({ productId: i.id, qty: i.qty })),
      shipping: { name: f.name, address: f.address, phone: f.phone },
      card: { number: f.number, expiry: f.expiry, cvc: f.cvc }
    } });
    cart.clear(); toast('Order placed!'); setTimeout(() => (location.href = '/orders.html'), 800);
  } catch (ex) { err.textContent = ex.message; err.classList.add('show'); btn.disabled = false; }
});
render();
