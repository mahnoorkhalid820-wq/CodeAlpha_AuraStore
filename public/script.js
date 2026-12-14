'use strict';
const $ = id => document.getElementById(id);
let products = [], category = 'All', user = null, register = false, pendingCheckout = false;
let cart = {};
try { cart = JSON.parse(localStorage.getItem('auraCart') || '{}') || {}; } catch {}
const money = n => 'Rs. ' + Number(n).toLocaleString('en-PK');
const escape = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const image = p => escape(p.image || p.image_url || p.image_path || '');
const price = p => Number(p.price) || 0;
const panels = ['cartDrawer','authModal','productModal','checkoutModal','accountModal'];
let timer;
function toast(message) { $('toast').textContent = message; $('toast').hidden = false; clearTimeout(timer); timer = setTimeout(() => $('toast').hidden = true, 3000); }
function openPanel(id) { panels.forEach(p => $(p).hidden = p !== id); $('overlay').hidden = !id; }
async function api(url, data) { const r = await fetch(url, data === undefined ? {} : {method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)}); const result = await r.json(); if (!r.ok) throw new Error(result.message || 'Request failed'); return result; }
function renderProducts() {
 const q = $('searchInput').value.trim().toLowerCase();
 const list = products.filter(p => (category === 'All' || String(p.category).toLowerCase() === category.toLowerCase()) && `${p.name} ${p.category} ${p.description || ''}`.toLowerCase().includes(q));
 $('productGrid').innerHTML = list.map(p => `<article class="product-card"><div class="product-image"><img src="${image(p)}" alt="${escape(p.name)}" data-detail="${Number(p.id)}" style="cursor:pointer;width:100%;object-fit:cover"></div><div class="product-info"><span class="product-category">${escape(p.category)}</span><h3><button data-detail="${Number(p.id)}" style="font:inherit;color:inherit;background:none;border:0;cursor:pointer;text-align:left">${escape(p.name)}</button></h3><p class="product-price">${money(price(p))}</p><button class="primary-btn add-to-cart" data-add="${Number(p.id)}">Add to Bag</button></div></article>`).join('') || '<p>No products found.</p>';
}
function filter(c) { category = c; document.querySelectorAll('.filter-btn').forEach(b => b.classList.toggle('active',b.dataset.category === c)); renderProducts(); }
function renderCart() {
 let total = 0, count = 0;
 $('cartItems').innerHTML = Object.entries(cart).map(([id,qty]) => { const p = products.find(p => String(p.id) === id); qty = Number(qty); if (!p || !Number.isInteger(qty) || qty < 1) return ''; total += price(p)*qty; count += qty; return `<div class="cart-item" style="display:flex;gap:12px;align-items:center;margin-bottom:16px"><img src="${image(p)}" alt="${escape(p.name)}" style="width:75px;height:85px;object-fit:cover"><div><h4>${escape(p.name)}</h4><p>${money(price(p)*qty)}</p><button data-minus="${id}">−</button> <span>${qty}</span> <button data-add="${id}">+</button> <button data-remove="${id}">Remove</button></div></div>`; }).join('') || '<p>Your shopping bag is empty.</p>';
 $('cartCount').textContent = count; $('cartTotal').textContent = money(total); $('checkoutBtn').disabled = !count;
 localStorage.setItem('auraCart',JSON.stringify(cart));
}
function add(id) {
 const p = products.find(p => String(p.id) === id);
 if (!p) return;
 if ((Number(cart[id]) || 0) >= Number(p.stock)) { toast('No more stock available for this product.'); return; }
 cart[id] = (Number(cart[id]) || 0)+1;
 renderCart(); toast('Added to your shopping bag.');
}
function detail(id) { const p = products.find(p => String(p.id) === id); if (!p) return; $('productDetails').innerHTML = `<img src="${image(p)}" alt="${escape(p.name)}" style="width:100%;max-height:300px;object-fit:contain"><h2>${escape(p.name)}</h2><p>${escape(p.description)}</p><h3>${money(price(p))}</h3><button class="primary-btn" data-add="${id}">Add to Bag</button>`; openPanel('productModal'); }
function authMode(value) { register = value; $('nameGroup').hidden = !value; $('name').required = value; $('password').minLength = value ? 8 : 0; $('password').autocomplete = value ? 'new-password' : 'current-password'; $('authTitle').textContent = value ? 'Create your account.' : 'Welcome to Aura.'; $('authSubtitle').textContent = value ? 'Join Aura today.' : 'Sign in to your account.'; $('authSubmit').textContent = value ? 'Register' : 'Sign In'; $('authSwitchText').textContent = value ? 'Already registered?' : 'New to Aura?'; $('toggleAuth').textContent = value ? 'Sign In' : 'Create an account'; $('authMessage').textContent = ''; }
async function account() {
 if (!user) { authMode(false); openPanel('authModal'); return; }
 $('accountDetails').innerHTML = `<p>${escape(user.name)}</p><p>${escape(user.email)}</p>`;
 $('orderHistory').textContent = 'Loading orders...';
 openPanel('accountModal');
 try {
  const orders = await api('/api/orders');
  $('orderHistory').innerHTML = orders.map(o => `<div style="padding:12px 0;border-bottom:1px solid #ddd"><strong>Order #${escape(o.id)}</strong><p>${escape(o.status)} · ${money(o.total)}</p><p>${escape(o.created_at)}</p>${o.items.map(i => `<p>${escape(i.name)} × ${escape(i.quantity)} — ${money(i.price*i.quantity)}</p>`).join('')}</div>`).join('') || '<p>No orders yet.</p>';
 } catch(err) { $('orderHistory').textContent = err.message; }
}
function checkout() { if ($('checkoutBtn').disabled) return; if (!user) { pendingCheckout = true; authMode(false); openPanel('authModal'); return; } $('customerName').value = user.name; $('checkoutMessage').textContent = ''; openPanel('checkoutModal'); }
document.addEventListener('click', e => { const b = e.target.closest('[data-add],[data-minus],[data-remove],[data-detail]'); if (!b) return; const d = b.dataset; if (d.add) add(d.add); else if (d.minus) { cart[d.minus]--; if (cart[d.minus] <= 0) delete cart[d.minus]; renderCart(); } else if (d.remove) { delete cart[d.remove]; renderCart(); } else detail(d.detail); });
document.querySelectorAll('.filter-btn,.collection-card').forEach(b => b.addEventListener('click', () => { $('searchInput').value = ''; filter(b.dataset.category); if (b.classList.contains('collection-card')) $('shop').scrollIntoView({behavior:'smooth'}); }));
$('searchInput').addEventListener('input',renderProducts);
$('searchBtn').onclick = () => { filter('All'); $('shop').scrollIntoView({behavior:'smooth'}); $('searchInput').focus({preventScroll:true}); };
$('cartBtn').onclick = () => { renderCart(); openPanel('cartDrawer'); };
$('accountBtn').onclick = account;
$('checkoutBtn').onclick = checkout;
$('toggleAuth').onclick = () => authMode(!register);
['closeCart','closeAuth','closeProduct','closeCheckout','closeAccount','overlay'].forEach(id => $(id).onclick = () => { pendingCheckout = false; openPanel(null); });
document.addEventListener('keydown',e => { if(e.key === 'Escape') { pendingCheckout = false; openPanel(null); } });
$('menuBtn').onclick = () => { const nav = document.querySelector('.nav-links'); nav.classList.toggle('active'); nav.style.display = nav.style.display === 'flex' ? '' : 'flex'; };
$('authForm').onsubmit = async e => { e.preventDefault(); $('authSubmit').disabled = true; try { const data = {email:$('email').value,password:$('password').value}; if(register) { data.name = $('name').value; const r = await api('/api/register',data); authMode(false); $('authMessage').textContent = r.message + ' Please sign in.'; } else { const r = await api('/api/login',data); user = r.user; $('authForm').reset(); toast(r.message); if(pendingCheckout) { pendingCheckout = false; checkout(); } else account(); } } catch(err) { $('authMessage').textContent = err.message; } finally { $('authSubmit').disabled = false; } };
$('logoutBtn').onclick = async () => { try { await api('/api/logout',{}); user = null; openPanel(null); toast('Logged out successfully.'); } catch(err) { toast(err.message); } };
$('checkoutForm').onsubmit = async e => {
 e.preventDefault();
 const button = $('checkoutForm').querySelector('button[type="submit"]');
 if (button.disabled) return;
 button.disabled = true;
 $('checkoutMessage').textContent = 'Placing your order...';
 try {
  const items = Object.entries(cart).filter(([id,q]) => products.some(p => String(p.id) === id) && Number.isInteger(Number(q)) && Number(q)>0).map(([id,q]) => ({productId:Number(id),quantity:Number(q)}));
  const result = await api('/api/orders', {
   customerName:$('customerName').value.trim(), phone:$('phone').value.trim(),
   address:$('address').value.trim(), city:$('city').value.trim(),
   payment:$('payment').value, items
  });
  cart = {};
  renderCart();
  $('checkoutForm').reset();
  $('checkoutMessage').textContent = '';
  openPanel(null);
  toast('Order #' + result.orderId + ' placed successfully!');
  try { products = await api('/api/products'); renderProducts(); renderCart(); } catch(err) { console.error(err); }
 } catch(err) { $('checkoutMessage').textContent = err.message; }
 finally { button.disabled = false; }
};
async function init() { openPanel(null); try { products = await api('/api/products'); renderProducts(); renderCart(); } catch(err) { $('productGrid').textContent = 'Could not load products. Make sure the server is running.'; } try { const r = await api('/api/me'); user = r.loggedIn ? r.user : null; } catch {} }
init();
