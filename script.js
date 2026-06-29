const products = [
  { id: 1, name: '雲朵棉連身衣', category: 'clothes', image: 'images/cloud-romper.jpg', price: 590, desc: '柔軟親膚、無審美焦慮的簡約穿搭。' },
  { id: 2, name: '安心奶瓶套組', category: 'care', image: 'images/bottle-set.jpg', price: 780, desc: '耐熱好清洗，新手媽媽日常必備。' },
  { id: 3, name: '童趣安撫玩偶', category: 'toy', image: 'images/teddy.jpg', price: 420, desc: '可愛造型，陪伴寶寶午睡與遊戲。' },
  { id: 4, name: '彌月暖心禮盒', category: 'gift', image: 'images/gift-box.jpg', price: 1280, desc: '質感包裝，送阿姨、姊姊都合適。' },
  { id: 5, name: '防水口水巾三入', category: 'care', image: 'images/bibs.jpg', price: 350, desc: '吸水快乾，日常照護更省心。' },
  { id: 6, name: '彩虹學步襪', category: 'clothes', image: 'images/socks.jpg', price: 260, desc: '止滑底紋，寶寶活動更安全。' },
  { id: 7, name: '積木感官玩具', category: 'toy', image: 'images/blocks.jpg', price: 490, desc: '練習抓握、辨色與親子互動。' },
  { id: 8, name: '新生兒祝福組', category: 'gift', image: 'images/newborn-set.jpg', price: 990, desc: '實用小物組合，彌月送禮首選。' }
];

const grid = document.getElementById('productGrid');
const searchInput = document.getElementById('searchInput');
const categorySelect = document.getElementById('categorySelect');
const cartBtn = document.getElementById('cartBtn');
const cartDrawer = document.getElementById('cartDrawer');
const closeCart = document.getElementById('closeCart');
const overlay = document.getElementById('overlay');
const cartItems = document.getElementById('cartItems');
const cartCount = document.getElementById('cartCount');
const cartTotal = document.getElementById('cartTotal');
const freeShipping = document.getElementById('freeShipping');
const wishlistBtn = document.getElementById('wishlistBtn');
const wishlistDrawer = document.getElementById('wishlistDrawer');
const closeWishlist = document.getElementById('closeWishlist');
const wishlistItems = document.getElementById('wishlistItems');
const wishlistCount = document.getElementById('wishlistCount');
const toast = document.getElementById('toast');
let cart = [];
let wishlist = [];
let donation = 18650;
const FREE_SHIPPING_THRESHOLD = 1500;

function money(value){ return `NT$${value.toLocaleString()}`; }
function showToast(text){ toast.textContent = text; toast.classList.add('show'); setTimeout(()=>toast.classList.remove('show'),1800); }

function renderProducts(){
  const keyword = searchInput.value.trim();
  const category = categorySelect.value;
  const filtered = products.filter(p => (category === 'all' || p.category === category) && p.name.includes(keyword));
  grid.innerHTML = filtered.map(p => `
    <article class="product-card">
      <button class="like ${wishlist.some(w => w.id === p.id) ? 'liked' : ''}" data-like="${p.id}" aria-label="收藏商品">${wishlist.some(w => w.id === p.id) ? '♥' : '♡'}</button>
      <img class="product-img" src="${p.image}" alt="${p.name}" loading="lazy" />
      <div class="product-body">
        <h3>${p.name}</h3>
        <p>${p.desc}</p>
        <div class="price">${money(p.price)}</div>
        <label class="qty-label" for="qty-${p.id}">訂購數量</label>
        <div class="qty-control" data-qty-box="${p.id}">
          <button type="button" class="qty-btn" data-minus="${p.id}">−</button>
          <input id="qty-${p.id}" type="number" min="1" max="99" value="1" inputmode="numeric" aria-label="${p.name} 訂購數量" />
          <button type="button" class="qty-btn" data-plus="${p.id}">＋</button>
        </div>
        <button class="add-btn" data-id="${p.id}">加入購物車</button>
      </div>
    </article>`).join('') || '<p>目前沒有符合的商品，請換個關鍵字試試。</p>';
}

function updateCart(){
  cartCount.textContent = cart.reduce((sum,item)=>sum+item.qty,0);
  cartItems.innerHTML = cart.map(item => `
    <div class="cart-item">
      <div><strong>${item.name}</strong><br><small>${money(item.price)} × ${item.qty}</small></div>
      <button class="add-btn" data-remove="${item.id}">移除</button>
    </div>`).join('') || '<p>購物車還是空的，快去挑選寶寶用品吧！</p>';
  const total = cart.reduce((sum,item)=>sum+item.price*item.qty,0);
  cartTotal.textContent = money(total);
  const diff = FREE_SHIPPING_THRESHOLD - total;
  if(total === 0){
    freeShipping.textContent = '滿 NT$1,500 免運，開始挑選寶寶用品吧！';
    freeShipping.classList.remove('success');
  }else if(diff > 0){
    freeShipping.textContent = `再買 ${money(diff)} 即享免運`;
    freeShipping.classList.remove('success');
  }else{
    freeShipping.textContent = '已達滿 NT$1,500 免運門檻！';
    freeShipping.classList.add('success');
  }
}

function updateWishlist(){
  wishlistCount.textContent = wishlist.length;
  wishlistItems.innerHTML = wishlist.map(item => `
    <div class="wishlist-item">
      <img src="${item.image}" alt="${item.name}" />
      <div>
        <h4>${item.name}</h4>
        <small>${money(item.price)}</small>
        <div class="wishlist-actions">
          <button class="small-btn" data-wish-add="${item.id}">加入購物車</button>
          <button class="small-btn" data-wish-remove="${item.id}">移除</button>
        </div>
      </div>
    </div>`).join('') || '<p>還沒有收藏商品，點商品左上角愛心即可加入。</p>';
}

function toggleWishlist(id){
  const product = products.find(p => p.id === Number(id));
  const exists = wishlist.some(item => item.id === product.id);
  wishlist = exists ? wishlist.filter(item => item.id !== product.id) : [...wishlist, product];
  updateWishlist();
  renderProducts();
  showToast(exists ? '已從收藏清單移除' : `${product.name} 已加入收藏`);
}

function getSelectedQty(id){
  const input = document.querySelector(`#qty-${id}`);
  const qty = Number(input?.value || 1);
  return Math.min(Math.max(qty, 1), 99);
}

function changeQty(id, step){
  const input = document.querySelector(`#qty-${id}`);
  if(!input) return;
  input.value = Math.min(Math.max(Number(input.value || 1) + step, 1), 99);
}

function addToCart(id){
  const product = products.find(p => p.id === Number(id));
  const qty = getSelectedQty(id);
  const exist = cart.find(item => item.id === product.id);
  exist ? exist.qty += qty : cart.push({...product, qty});
  updateCart();
  showToast(`${product.name} 已加入購物車 × ${qty}`);
}

document.addEventListener('click', e => {
  if(e.target.matches('[data-id]')) addToCart(e.target.dataset.id);
  if(e.target.matches('[data-minus]')) changeQty(e.target.dataset.minus, -1);
  if(e.target.matches('[data-plus]')) changeQty(e.target.dataset.plus, 1);
  if(e.target.matches('[data-remove]')){ cart = cart.filter(i => i.id !== Number(e.target.dataset.remove)); updateCart(); }
  if(e.target.matches('[data-wish-add]')) addToCart(e.target.dataset.wishAdd);
  if(e.target.matches('[data-wish-remove]')) toggleWishlist(e.target.dataset.wishRemove);
  if(e.target.matches('[data-like]')) toggleWishlist(e.target.dataset.like);
  if(e.target.matches('.side-menu [data-filter]')){ categorySelect.value = e.target.dataset.filter; renderProducts(); }
});

searchInput.addEventListener('input', renderProducts);
categorySelect.addEventListener('change', renderProducts);
cartBtn.addEventListener('click', () => { cartDrawer.classList.add('open'); wishlistDrawer.classList.remove('open'); overlay.classList.add('show'); });
wishlistBtn.addEventListener('click', () => { wishlistDrawer.classList.add('open'); cartDrawer.classList.remove('open'); overlay.classList.add('show'); });
closeCart.addEventListener('click', closeDrawer);
closeWishlist.addEventListener('click', closeDrawer);
overlay.addEventListener('click', closeDrawer);
function closeDrawer(){ cartDrawer.classList.remove('open'); wishlistDrawer.classList.remove('open'); overlay.classList.remove('show'); }

document.getElementById('checkoutBtn').addEventListener('click', () => showToast(cart.length ? '此為作品展示：結帳流程已觸發' : '請先加入商品'));
document.getElementById('donateBtn').addEventListener('click', () => {
  donation += 50;
  document.getElementById('donateAmount').textContent = `NT$ ${donation.toLocaleString()}`;
  document.getElementById('progressBar').style.width = `${Math.min(donation / 30000 * 100, 100)}%`;
  showToast('謝謝你的公益支持！');
});

document.getElementById('contactForm').addEventListener('submit', e => {
  e.preventDefault();
  showToast('訊息已送出，我們會盡快回覆');
  e.target.reset();
});

document.getElementById('menuBtn').addEventListener('click', () => document.getElementById('navMenu').classList.toggle('open'));
document.getElementById('themeBtn').addEventListener('click', () => document.body.classList.toggle('dark'));

const slides = [...document.querySelectorAll('.slide')];
let slideIndex = 0;
function showSlide(index){ slides.forEach((s,i)=>s.classList.toggle('active', i === index)); }
document.getElementById('nextSlide').addEventListener('click', () => { slideIndex = (slideIndex + 1) % slides.length; showSlide(slideIndex); });
document.getElementById('prevSlide').addEventListener('click', () => { slideIndex = (slideIndex - 1 + slides.length) % slides.length; showSlide(slideIndex); });
setInterval(()=>{ slideIndex = (slideIndex + 1) % slides.length; showSlide(slideIndex); }, 4000);

renderProducts();
updateCart();
updateWishlist();

document.querySelectorAll('.charity-link').forEach(link => {
  link.addEventListener('click', () => showToast(`即將前往：${link.textContent}`));
});
