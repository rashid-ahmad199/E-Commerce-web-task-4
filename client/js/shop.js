const $ = (s) => document.querySelector(s);
let page = 1; const loaded = {};

async function loadCategories() {
  const cats = await api('/products/categories');
  $('#category').innerHTML = '<option value="">All</option>' + cats.map(c => `<option>${esc(c)}</option>`).join('');
}

async function load() {
  const p = new URLSearchParams({ page, limit: 8, sort: $('#sort').value });
  ['q', 'category', 'minPrice', 'maxPrice'].forEach(k => { const v = $('#' + k).value.trim(); if (v) p.set(k, v); });
  $('#grid').innerHTML = '<p class="muted">Loading products…</p>';
  try {
    const d = await api('/products?' + p);
    d.products.forEach(x => (loaded[x._id] = x));
    $('#grid').innerHTML = d.products.length ? d.products.map(card).join('') : '<p class="muted">No products match your filters.</p>';
    $('#pageInfo').textContent = `Page ${d.page} of ${d.pages} (${d.total} products)`;
    $('#prev').disabled = d.page <= 1; $('#next').disabled = d.page >= d.pages;
  } catch (e) { $('#grid').innerHTML = `<p class="error show">${esc(e.message)}</p>`; }
}

function card(p) {
  const stock = p.stock === 0 ? '<span class="stock-out">Out of stock</span>' : p.stock <= 5 ? `<span class="stock-low">Only ${p.stock} left</span>` : '<span class="muted">In stock</span>';
  return `<div class="card product"><img src="${esc(p.image) || PLACEHOLDER}" alt="${esc(p.name)}" onerror="this.onerror=null;this.src=PLACEHOLDER">
    <div class="body"><span class="tag">${esc(p.category)}</span><h3>${esc(p.name)}</h3>
    <div class="muted" style="font-size:.9rem">${esc(p.description)}</div>
    <div class="price">${money(p.price)}</div>${stock}
    <button class="btn" style="margin-top:auto" ${p.stock === 0 ? 'disabled' : ''} onclick="addToCart('${p._id}')">Add to Cart</button></div></div>`;
}

function addToCart(id) { cart.add(loaded[id]); toast('Added to cart'); }
function reset() { page = 1; load(); }

let timer;
$('#q').addEventListener('input', () => { clearTimeout(timer); timer = setTimeout(reset, 300); });
['category', 'minPrice', 'maxPrice', 'sort'].forEach(id => $('#' + id).addEventListener('change', reset));
$('#prev').onclick = () => { page--; load(); };
$('#next').onclick = () => { page++; load(); };
loadCategories().then(load);
