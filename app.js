const defaultProducts = [
  {id:1,name:'The Everyday Overshirt',category:'Clothing',price:2490,stock:12,image:'https://images.unsplash.com/photo-1596755389378-c31d21fd1273?auto=format&fit=crop&w=800&q=80',tag:'BESTSELLER'},
  {id:2,name:'Linen Weekend Shirt',category:'Clothing',price:1890,stock:7,image:'https://images.unsplash.com/photo-1603252110481-7ba873bf42ab?auto=format&fit=crop&w=800&q=80',tag:'NEW'},
  {id:3,name:'Canvas Carryall',category:'Accessories',price:1290,stock:18,image:'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=800&q=80'},
  {id:4,name:'Hand-thrown Coffee Cup',category:'Home',price:690,stock:3,image:'https://images.unsplash.com/photo-1514228742587-6b1558fcca3d?auto=format&fit=crop&w=800&q=80',tag:'LOW STOCK'},
  {id:5,name:'Relaxed Cotton Trousers',category:'Clothing',price:2190,stock:9,image:'https://images.unsplash.com/photo-1624378439575-d8705ad7ae80?auto=format&fit=crop&w=800&q=80'},
  {id:6,name:'Brass Everyday Watch',category:'Accessories',price:2990,stock:5,image:'https://images.unsplash.com/photo-1524805444758-089113d48a6d?auto=format&fit=crop&w=800&q=80'}
];
let products=JSON.parse(localStorage.getItem('tt-products')||'null')||defaultProducts;
let cart=JSON.parse(localStorage.getItem('tt-cart')||'[]');
let activeCategory='All';
const money=n=>'₹'+Number(n).toLocaleString('en-IN');
const $=s=>document.querySelector(s);
function save(){localStorage.setItem('tt-products',JSON.stringify(products));localStorage.setItem('tt-cart',JSON.stringify(cart))}
function showToast(message){const t=$('#toast');t.textContent=message;t.classList.add('show');setTimeout(()=>t.classList.remove('show'),2500)}
function renderFilters(){const cats=['All',...new Set(products.map(p=>p.category))];$('#filters').innerHTML=cats.map(c=>`<button class="filter ${c===activeCategory?'active':''}" data-cat="${c}">${c}</button>`).join('');document.querySelectorAll('.filter').forEach(b=>b.onclick=()=>{activeCategory=b.dataset.cat;renderFilters();renderProducts()})}
function renderProducts(){let list=products.filter(p=>activeCategory==='All'||p.category===activeCategory);const sort=$('#sort').value;if(sort==='low')list.sort((a,b)=>a.price-b.price);if(sort==='high')list.sort((a,b)=>b.price-a.price);$('#product-grid').innerHTML=list.map(p=>`<article class="product-card"><div class="product-image"><img src="${p.image}" alt="${p.name}" loading="lazy">${p.tag?`<span class="tag">${p.tag}</span>`:''}</div><div class="product-info"><div><p class="product-name">${p.name}</p><span class="product-meta">${p.category}</span></div><span class="product-price">${money(p.price)}</span></div><button class="add-button" data-add="${p.id}">Add to bag <span>＋</span></button></article>`).join('')||'<p class="muted">No products in this category just yet.</p>';document.querySelectorAll('[data-add]').forEach(b=>b.onclick=()=>addToCart(+b.dataset.add))}
function addToCart(id){const product=products.find(p=>p.id===id);if(!product)return;const item=cart.find(x=>x.id===id);if(item)item.qty++;else cart.push({id,qty:1});save();renderCart();showToast('Added to your bag')}
function renderCart(){const count=cart.reduce((a,x)=>a+x.qty,0);$('#cart-count').textContent=count;const total=cart.reduce((a,x)=>{const p=products.find(p=>p.id===x.id);return a+(p?p.price*x.qty:0)},0);$('#cart-total').textContent=money(total);$('#cart-items').innerHTML=cart.length?cart.map(x=>{const p=products.find(p=>p.id===x.id);return p?`<div class="cart-item"><img src="${p.image}" alt=""><div style="flex:1"><h4>${p.name}</h4><div class="cart-controls"><span>${money(p.price)} × ${x.qty}</span><span><button data-minus="${p.id}" aria-label="Remove one">−</button> <button data-plus="${p.id}" aria-label="Add one">＋</button> <button data-remove="${p.id}">Remove</button></span></div></div></div>`:''}).join(''):'<p class="muted" style="padding:30px 0">Your bag is empty for now.</p>';document.querySelectorAll('[data-plus]').forEach(b=>b.onclick=()=>change(+b.dataset.plus,1));document.querySelectorAll('[data-minus]').forEach(b=>b.onclick=()=>change(+b.dataset.minus,-1));document.querySelectorAll('[data-remove]').forEach(b=>b.onclick=()=>{cart=cart.filter(x=>x.id!==+b.dataset.remove);save();renderCart()})}
function change(id,delta){const x=cart.find(x=>x.id===id);if(x)x.qty+=delta;cart=cart.filter(x=>x.qty>0);save();renderCart()}
function openCart(){$('#cart-drawer').classList.add('open');$('#overlay').classList.add('show')}
function closeCart(){$('#cart-drawer').classList.remove('open');$('#overlay').classList.remove('show')}
function checkout(){
  if(!cart.length)return showToast('Add something to your bag first');
  const total=cart.reduce((sum,item)=>sum+(products.find(p=>p.id===item.id)?.price||0)*item.qty,0);
  const config=window.STORE_PAYMENT_CONFIG||{};
  const upiId=String(config.upiId||'').trim();
  const validUpi=/^[\w.\-]{2,256}@[\w.-]{2,64}$/.test(upiId)&&upiId!=='YOUR_MERCHANT_UPI_ID';
  if(!validUpi){
    $('#checkout-content').innerHTML=`<div class="payment-box"><p class="eyebrow">UPI CHECKOUT SETUP</p><h2>One last store detail</h2><p class="muted">Add your verified merchant UPI ID in <code>payment-config.js</code> to create a payment QR for this order.</p><div class="payment-setup-note">A placeholder ID cannot receive money. We won't show a fake QR or mark an order as paid.</div></div>`;
    $('#checkout-modal').classList.add('show');return;
  }
  const orderRef=`TT${Date.now().toString().slice(-10)}`;
  const params=new URLSearchParams({pa:upiId,pn:config.merchantName||'Thread and Timber',am:(total/100).toFixed(2),cu:'INR',tn:`Order ${orderRef}`,tr:orderRef});
  const upiUri=`upi://pay?${params.toString()}`;
  const qrUrl=`https://api.qrserver.com/v1/create-qr-code/?size=240x240&format=png&ecc=M&margin=12&data=${encodeURIComponent(upiUri)}`;
  $('#checkout-content').innerHTML=`<div class="payment-box"><p class="eyebrow">UPI PAYMENT · ${orderRef}</p><h2>Pay ${money(total)}</h2><p class="payment-recipient">To <strong>${config.merchantName||'Thread and Timber'}</strong><br><span>${upiId}</span></p><img class="qr" src="${qrUrl}" alt="UPI payment QR for ${money(total)} to ${upiId}" /><p class="muted">Scan this code in your UPI app and check the amount and recipient before paying.</p><a class="button dark full" href="${upiUri}">Open UPI app <span>↗</span></a><p class="payment-warning">Keep this page open until you verify the payment in your merchant UPI app. This demo storefront cannot confirm payment or create a real order.</p></div>`;
  const qr=$('#checkout-content .qr');qr.onerror=()=>{qr.hidden=true;const fallback=document.createElement('p');fallback.className='payment-setup-note';fallback.textContent='QR image could not load. Use “Open UPI app” instead.';qr.after(fallback)};
  $('#checkout-modal').classList.add('show');
}
$('#cart-button').onclick=openCart;
$('#close-cart').onclick=closeCart;
$('#overlay').onclick=closeCart;
$('#checkout-button').onclick=checkout;
$('#close-modal').onclick=()=>$('#checkout-modal').classList.remove('show');
$('#checkout-modal').addEventListener('click',event=>{if(event.target.id==='checkout-modal')$('#checkout-modal').classList.remove('show')});
$('#sort').onchange=renderProducts;
renderFilters();renderProducts();renderCart();
