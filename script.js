/* ==========================================================================
   Accra Savour — Application Logic
   Vanilla JavaScript, localStorage persistence, Paystack Test Mode ready.
   ========================================================================== */

/* ---------- Config ---------- */
const CURRENCY = 'GHS';
const CURRENCY_SYMBOL = '₵';

// Paystack test public key — replace with your live key in production.
// Test cards: 4084 0840 8604 6795 (any future expiry, any CVV, PIN 3310)
const PAYSTACK_PUBLIC_KEY = 'pk_test_CcijrCfZBuqDzBWp3qSrBEZCqBUfQVz4CWGHWF91iaEw';
const PAYSTACK_SCRIPT_URL = 'https://js.paystack.co/v1/inline.js';

// Test card details for local/dev testing (any expiry, any CVV, PIN 3310)
const TEST_CARD_NUMBER = '4084 0840 8604 6795';
const TEST_CARD_PIN = '3310';

const STORAGE_KEY_CART = 'accrasavour_cart';
const STORAGE_KEY_ORDER = 'accrasavour_last_order';

// Authentication storage keys
const STORAGE_KEY_USERS = 'accraSavourUsers';
const STORAGE_KEY_CURRENT_USER = 'accraSavourCurrentUser';

// Flat delivery fee (₵) — free delivery in Accra for this project.
const DELIVERY_FEE = 0;

/* ---------- Styled food-image fallback (SVG data URI, brand palette) ----------
   Guaranteed to render with no external request, so it can never 404.       */
function foodImage(label, emoji, w = 600, h = 450) {
  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">` +
    `<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1">` +
    `<stop offset="0" stop-color="#B85042"/><stop offset="1" stop-color="#8E3E32"/>` +
    `</linearGradient></defs>` +
    `<rect width="${w}" height="${h}" fill="url(#g)"/>` +
    `<circle cx="${w / 2}" cy="${h / 2 - 50}" r="105" fill="rgba(255,255,255,0.14)"/>` +
    `<circle cx="${w / 2}" cy="${h / 2 - 50}" r="82" fill="rgba(28,27,25,0.18)"/>` +
    `<text x="${w / 2}" y="${h / 2 + 20}" font-size="118" text-anchor="middle">${emoji}</text>` +
    `<text x="${w / 2}" y="${h - 58}" font-size="34" fill="#F7F4EF" font-family="Georgia, 'Times New Roman', serif" ` +
    `text-anchor="middle" font-weight="700" letter-spacing="0.02em">${label}</text>` +
    `</svg>`;
  return 'data:image/svg+xml;utf8,' + encodeURIComponent(svg);
}

/* ---------- Menu data (Ghana restaurant) ---------- */
const FOOD_IMAGES = {
  jollof:    './images/Jollof.avif',
  waakye:    './images/Waakye.webp',
  banku:     './images/Grilled_tilapia_with_banku.jpg',
  redred:    './images/red red.jpg',
  groundnut: './images/Groundnut soup.jpg',
  light:     './images/light soup.jpg',
  burgerC:   './images/crispy chicken burger.jpg',
  burgerB:   './images/classic beef burger.jpg',
  chinchinga:'./images/chinchinga.jpg',
  kelewele:  './images/kelewele.jpg',
  bofrot:    './images/bofrot.jpg',
  sobolo:    './images/sobolo.jpg',
  fanice:    './images/fan ice.jpg',
  water:     './images/water.jpg',
  platter:   './images/Jollof.avif',
  bankuTila: './images/Grilled_tilapia_with_banku.jpg',
  kitchen:   './images/Jollof.avif'
};

const MENU_ITEMS = [
  {
    id: 1, name: 'Jollof Rice & Grilled Chicken', category: 'rice',
    price: 45.00, currency: 'GHS',
    description: 'Signature tomato jollof served with grilled chicken, shito and fried plantain.',
    image: FOOD_IMAGES.jollof,
    popular: true
  },
  {
    id: 2, name: 'Waakye with Fish & Shito', category: 'rice',
    price: 35.00, description: 'Beans and rice classic with boiled egg, spaghetti, fish and shito.',
    image: FOOD_IMAGES.waakye
  },
  {
    id: 3, name: 'Banku & Grilled Tilapia', category: 'mains',
    price: 50.00, description: 'Fermented corn dough with grilled tilapia, pepper sauce and okro stew.',
    image: FOOD_IMAGES.banku
  },
  {
    id: 4, name: 'Red Red with Fried Plantain', category: 'mains',
    price: 30.00, description: 'Black-eyed pea stew in palm oil with sweet fried plantain and avocado.',
    image: FOOD_IMAGES.redred, vegetarian: true
  },
  {
    id: 5, name: 'Groundnut Soup with Fufu', category: 'mains',
    price: 40.00, description: 'Rich peanut soup served with fufu and your choice of chicken or goat.',
    image: FOOD_IMAGES.groundnut
  },
  {
    id: 6, name: 'Light Soup with Goat Meat', category: 'mains',
    price: 55.00, description: 'Light tomato soup with tender goat meat, served with rice balls.',
    image: FOOD_IMAGES.light
  },
  {
    id: 7, name: 'Crispy Chicken Burger', category: 'burgers',
    price: 35.00, description: 'Buttermilk fried chicken, lettuce, tomato and special sauce in a brioche bun.',
    image: FOOD_IMAGES.burgerC
  },
  {
    id: 8, name: 'Classic Beef Burger', category: 'burgers',
    price: 40.00, description: 'Grilled beef patty, cheese, caramelized onions and house sauce.',
    image: FOOD_IMAGES.burgerB, popular: true
  },
  {
    id: 9, name: 'Chinchinga (Suya Kebab)', category: 'sides',
    price: 25.00, description: 'Spicy grilled beef skewers with sliced onions and extra shito.',
    image: FOOD_IMAGES.chinchinga
  },
  {
    id: 10, name: 'Kelewele', category: 'sides',
    price: 20.00, description: 'Spiced fried ripe plantain cubes with roasted peanuts.',
    image: FOOD_IMAGES.kelewele, vegetarian: true
  },
  {
    id: 11, name: 'Bofrot (Ghanaian Donut)', category: 'desserts',
    price: 15.00, description: 'Sweet fried dough balls dusted with sugar — served warm.',
    image: FOOD_IMAGES.bofrot, vegetarian: true
  },
  {
    id: 12, name: 'Sobolo (Hibiscus Drink)', category: 'drinks',
    price: 12.00, description: 'Chilled hibiscus infusion with pineapple and ginger.',
    image: FOOD_IMAGES.sobolo, vegetarian: true
  },
  {
    id: 13, name: 'Fan Ice / Fan Yogo', category: 'desserts',
    price: 10.00, description: 'Vanilla ice cream on a stick — the classic Ghanaian treat.',
    image: FOOD_IMAGES.fanice, vegetarian: true
  },
  {
    id: 14, name: 'Bottled Water', category: 'drinks',
    price: 5.00, description: '500ml still water.',
    image: FOOD_IMAGES.water, vegetarian: true
  }
];

const CATEGORIES = [
  { key: 'all', label: 'All' },
  { key: 'rice', label: 'Jollof & Rice' },
  { key: 'mains', label: 'Mains & Soups' },
  { key: 'burgers', label: 'Burgers' },
  { key: 'sides', label: 'Sides' },
  { key: 'drinks', label: 'Drinks' },
  { key: 'desserts', label: 'Desserts' }
];
/* ---------- Cart state ---------- */
let cart = JSON.parse(localStorage.getItem(STORAGE_KEY_CART)) || [];

function saveCart() {
  localStorage.setItem(STORAGE_KEY_CART, JSON.stringify(cart));
  updateCartBadge();
  if (typeof renderCartSidebarTotal === 'function') renderCartSidebarTotal();
}

function addToCart(itemId, qty = 1) {
  const item = MENU_ITEMS.find(i => i.id === itemId);
  if (!item) return;
  const existing = cart.find(i => i.id === itemId);
  if (existing) {
    existing.qty += qty;
  } else {
    cart.push({ id: item.id, name: item.name, price: item.price, image: item.image, qty });
  }
  saveCart();
  showToast(`${item.name} added to cart`, 'success');
}

function removeFromCart(itemId) {
  cart = cart.filter(i => i.id !== itemId);
  saveCart();
  renderCart();
}

function changeQuantity(itemId, delta) {
  const item = cart.find(i => i.id === itemId);
  if (!item) return;
  item.qty += delta;
  if (item.qty <= 0) removeFromCart(itemId);
  else {
    saveCart();
    renderCart();
  }
}

function clearCart() {
  cart = [];
  saveCart();
  renderCart();
}

function getCartTotal() {
  return cart.reduce((sum, i) => sum + i.price * i.qty, 0);
}

function getDeliveryFee() {
  return cart.length === 0 ? 0 : DELIVERY_FEE;
}

function getGrandTotal() {
  return getCartTotal() + getDeliveryFee();
}

function getCartCount() {
  return cart.reduce((sum, i) => sum + i.qty, 0);
}

function updateCartBadge() {
  const badges = document.querySelectorAll('.cart-badge');
  const count = getCartCount();
  badges.forEach(b => {
    b.textContent = count;
    b.style.display = count > 0 ? 'inline-flex' : 'none';
  });
}

function formatPrice(price) {
  return `${CURRENCY_SYMBOL} ${price.toFixed(2)}`;
}

/* ---------- Generic render helpers ---------- */
function renderMenuCard(item) {
  return `
    <article class="menu-card" data-id="${item.id}">
      <div class="menu-card-media">
        <img src="${item.image}" alt="${item.name}" loading="lazy">
        ${item.popular ? '<span class="menu-card-badge">Popular</span>' : ''}
      </div>
      <div class="menu-card-content">
        <div class="menu-card-meta">
          <h3>${item.name}</h3>
          <span class="menu-card-price">${formatPrice(item.price)}</span>
        </div>
        <p>${item.description}</p>
        <div class="menu-card-actions">
          <button class="btn btn--primary btn--full add-to-cart" data-id="${item.id}">Add to Cart</button>
        </div>
      </div>
    </article>
  `;
}

function initAddToCartButtons() {
  document.querySelectorAll('.add-to-cart').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = Number(btn.dataset.id);
      btn.classList.add('loading-state');
      const original = btn.innerHTML;
      btn.innerHTML = '<span class="loader active"><span></span></span> Adding…';
      setTimeout(() => {
        addToCart(id);
        btn.classList.remove('loading-state');
        btn.innerHTML = original;
      }, 400);
    });
  });
}
/* ---------- Menu page: render + filters ---------- */
function renderMenu(filterKey = 'all') {
  const grid = document.getElementById('menu-grid');
  if (!grid) return;

  // Clear existing content
  grid.innerHTML = '';

  const filtered = filterKey === 'all'
    ? MENU_ITEMS
    : MENU_ITEMS.filter(i => i.category === filterKey);

  filtered.forEach(item => {
    const card = renderMenuCard(item);
    grid.insertAdjacentHTML('beforeend', card);
  });

  initAddToCartButtons();
}

// Ensure menu renders immediately if script loads late
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => renderMenu('all'));
} else {
  renderMenu('all');
}

function initFilterTabs() {
  const tabs = document.querySelectorAll('.filter-tabs button');
  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      tabs.forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      renderMenu(tab.dataset.category);
    });
  });
}

function renderFilterTabs() {
  const container = document.getElementById('filter-tabs');
  if (!container) return;
  container.innerHTML = CATEGORIES.map(c => `
    <button class="${c.key === 'all' ? 'active' : ''}" data-category="${c.key}">${c.label}</button>
  `).join('');
  initFilterTabs();
}

/* ---------- Homepage featured ---------- */
function renderHomepage() {
  const container = document.getElementById('featured-grid');
  if (!container) return;
  const featured = MENU_ITEMS.filter(i => i.popular).slice(0, 4);
  container.innerHTML = featured.map((item, i) => `
    <article class="featured-card">
      <div class="featured-card-media">
        <img src="${item.image}" alt="${item.name}" loading="lazy">
        <div class="accents">
          <span class="tag">${item.category.charAt(0).toUpperCase() + item.category.slice(1)}</span>
          <span class="tag">${formatPrice(item.price)}</span>
        </div>
      </div>
      <div class="featured-card-content">
        <span class="featured-card-kicker">${item.popular ? 'Popular' : 'New'}</span>
        <h3>${item.name}</h3>
        <p>${item.description}</p>
        <div class="featured-card-price">${formatPrice(item.price)}</div>
        <button class="btn btn--primary btn--full add-to-cart featured-add" data-id="${item.id}" style="margin-top:auto">Add to Cart</button>
      </div>
    </article>
  `).join('');
  container.querySelectorAll('.featured-add').forEach(btn => {
    btn.addEventListener('click', () => addToCart(Number(btn.dataset.id)));
  });
}
/* ---------- Cart page ---------- */
function renderCartItem(item) {
  return `
    <div class="cart-item" data-id="${item.id}">
      <div class="cart-item-media">
        <img src="${item.image}" alt="${item.name}" loading="lazy">
      </div>
      <div class="cart-item-info">
        <h3>${item.name}</h3>
        <p>${formatPrice(item.price)} each</p>
      </div>
      <div class="cart-item-price">${formatPrice(item.price * item.qty)}</div>
      <div class="cart-item-controls">
        <button class="btn--ghost qty-btn" data-id="${item.id}" data-delta="-1" aria-label="Decrease quantity">−</button>
        <span class="qty-value">${item.qty}</span>
        <button class="btn--ghost qty-btn" data-id="${item.id}" data-delta="1" aria-label="Increase quantity">+</button>
      </div>
      <button class="remove-item" data-id="${item.id}" aria-label="Remove item">Remove</button>
    </div>
  `;
}

function renderCart() {
  const container = document.getElementById('cart-items');
  if (!container) return;
  if (cart.length === 0) {
    container.innerHTML = `
      <div class="cart-empty">
        <h2>Your cart is empty</h2>
        <p>Nothing here yet — explore the menu and add some dishes.</p>
        <a href="menu.html" class="btn btn--primary">View Menu</a>
      </div>`;
    renderCartSidebarTotal();
    updateCheckoutButton();
    return;
  }
  container.innerHTML = cart.map(renderCartItem).join('');
  container.querySelectorAll('.qty-btn').forEach(btn => {
    btn.addEventListener('click', () => changeQuantity(Number(btn.dataset.id), Number(btn.dataset.delta)));
  });
  container.querySelectorAll('.remove-item').forEach(btn => {
    btn.addEventListener('click', () => removeFromCart(Number(btn.dataset.id)));
  });
  renderCartSidebarTotal();
  updateCheckoutButton();
}

function updateCheckoutButton() {
  const btn = document.getElementById('checkout-btn');
  if (!btn) return;
  const hasItems = cart.length > 0;
  btn.disabled = !hasItems;
  btn.classList.toggle('disabled', !hasItems);
  btn.setAttribute('aria-disabled', String(!hasItems));
}

function renderCartSidebarTotal() {
  const totalEl = document.getElementById('cart-total');
  const countEl = document.getElementById('cart-count');
  const emptyState = document.getElementById('cart-empty-state');
  const deliveryEl = document.getElementById('cart-delivery');
  const grandEl = document.getElementById('cart-total-final');
  const hasItems = cart.length > 0;
  const subtotal = getCartTotal();
  const delivery = getDeliveryFee();
  const grand = getGrandTotal();
  if (totalEl) totalEl.textContent = formatPrice(subtotal);
  if (deliveryEl) deliveryEl.textContent = delivery === 0 ? 'Free' : formatPrice(delivery);
  if (grandEl) grandEl.textContent = formatPrice(grand);
  if (countEl) countEl.textContent = getCartCount();
  const drawerTotal = document.getElementById('drawer-total');
  if (drawerTotal) drawerTotal.textContent = formatPrice(grand);
  if (emptyState) emptyState.style.display = hasItems ? 'none' : 'block';
  const sidebarItems = document.getElementById('cart-sidebar-items');
  if (sidebarItems) {
    sidebarItems.innerHTML = hasItems ? cart.map(i => `
      <div style="display:flex;justify-content:space-between;gap:1rem;margin-bottom:0.75rem;font-size:0.9rem">
        <span>${i.name} × ${i.qty}</span>
        <span>${formatPrice(i.price * i.qty)}</span>
      </div>
    `).join('') : '<p style="font-size:0.9rem;color:var(--muted)">No items yet.</p>';
  }
  updateCheckoutButton();
}

const checkoutBtn = document.getElementById('checkout-btn');
if (checkoutBtn) {
  checkoutBtn.addEventListener('click', () => {
    if (getCartCount() === 0) {
      showToast('Your cart is empty', 'error');
      return;
    }
    window.location.href = 'checkout.html';
  });
}
/* ---------- Checkout ---------- */
function initCheckout() {
  const form = document.getElementById('checkout-form');
  const orderType = document.getElementById('order-type');
  const deliveryFields = document.getElementById('delivery-fields');
  const paymentMethod = document.getElementById('payment-method');
  const paystackNotice = document.getElementById('paystack-notice');
  const placeOrderBtn = document.getElementById('place-order-btn');
  const btnText = placeOrderBtn.querySelector('.btn-text');
  const btnLoader = placeOrderBtn.querySelector('.btn-loader');

  // Show test-mode notice if using placeholder key
  const IS_TEST_KEY = PAYSTACK_PUBLIC_KEY.includes('your_test_public_key');
  paystackNotice.style.display = IS_TEST_KEY ? 'flex' : 'none';

  orderType.addEventListener('change', () => {
    const show = orderType.value === 'delivery';
    deliveryFields.classList.toggle('open', show);
    deliveryFields.querySelectorAll('input, textarea, select').forEach(el => {
      el.required = show;
    });
    if (!show) deliveryFields.querySelectorAll('input, textarea').forEach(el => el.value = '');
  });

  paymentMethod.addEventListener('change', () => {
    const isDigital = paymentMethod.value === 'card';
    paystackNotice.style.display = isDigital ? 'flex' : 'none';
  });

  renderCheckoutSummary();

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (getCartCount() === 0) {
      showToast('Your cart is empty', 'error');
      return;
    }

    let valid = true;
    const requiredInputs = form.querySelectorAll('input[required], select[required], textarea[required]');
    requiredInputs.forEach(input => {
      const group = input.closest('.form-group');
      if (!input.value.trim()) {
        input.classList.add('error');
        const msg = group.querySelector('.error-msg');
        if (msg) msg.classList.add('visible');
        valid = false;
      } else {
        input.classList.remove('error');
        const msg = group.querySelector('.error-msg');
        if (msg) msg.classList.remove('visible');
      }
    });
    if (!valid) {
      showToast('Please fill in all required fields', 'error');
      return;
    }

    const formData = new FormData(form);
    const order = {
      id: generateOrderNumber(),
      date: new Date().toISOString(),
      status: 'pending',
      items: [...cart],
      subtotal: getCartTotal(),
      deliveryFee: getDeliveryFee(),
      total: getGrandTotal(),
      customer: {
        name: formData.get('customer-name'),
        phone: formData.get('customer-phone'),
        email: formData.get('customer-email')
      },
      orderType: formData.get('order-type'),
      delivery: formData.get('order-type') === 'delivery' ? {
        location: formData.get('delivery-location'),
        landmark: formData.get('delivery-landmark') || '',
        notes: formData.get('delivery-notes') || ''
      } : null,
      paymentMethod: formData.get('payment-method'),
      paymentStatus: 'pending'
    };

    const method = order.paymentMethod;
    if (method === 'card') {
      // Initialize Paystack popup and open it — do NOT finalize/clear order here
      // The callback will handle finalizing the order upon successful payment
      initPaystackAndOpen(order);
    } else {
      order.paymentStatus = 'cod';
      saveLastOrder(order);
      clearCart();
      window.location.href = `confirmation.html?order=${order.id}`;
    }
  });
}
// Initialize Paystack popup and open it — does NOT immediately finalize/clear the order
// The callback handles finalizing the order upon successful payment
function initPaystackAndOpen(order) {
  const placeOrderBtn = document.getElementById('place-order-btn');
  const btnText = placeOrderBtn.querySelector('.btn-text');
  const btnLoader = placeOrderBtn.querySelector('.btn-loader');
  setLoading(placeOrderBtn, btnText, btnLoader, true);

  const ref = 'AS-' + Date.now(); // unique reference for this payment attempt

  const handler = PaystackPop.setup({
    key: PAYSTACK_PUBLIC_KEY,
    email: order.customer.email,
    amount: Math.round(order.total * 100),
    currency: 'GHS',
    ref: ref,
    metadata: {
      custom_fields: [
        { display_name: 'Order Number', variable_name: 'order_number', value: order.id },
        { display_name: 'Customer Name', variable_name: 'customer_name', value: order.customer.name },
        { display_name: 'Phone', variable_name: 'phone', value: order.customer.phone },
        { display_name: 'Order Type', variable_name: 'order_type', value: order.orderType },
        { display_name: 'Total', variable_name: 'total', value: order.total }
      ]
    },
    callback: function (response) {
      // Payment successful - finalize order and show receipt
      order.paymentReference = response.reference;
      order.paymentStatus = 'paid';
      saveLastOrder(order);
      clearCart();
      setLoading(placeOrderBtn, btnText, btnLoader, false);
      showToast('Payment successful! Placing your order…', 'success');
      setTimeout(() => {
        window.location.href = `confirmation.html?order=${order.id}`;
      }, 800);
    },
    onClose: function () {
      // Payment cancelled - keep checkout open and re-enable submit button
      showToast('Payment was cancelled', 'error');
      setLoading(placeOrderBtn, btnText, btnLoader, false);
    }
  });
  handler.openIframe();
}

function setLoading(btn, textEl, loaderEl, loading) {
  if (loading) {
    btn.disabled = true;
    textEl.style.display = 'none';
    loaderEl.style.display = 'block';
  } else {
    btn.disabled = false;
    textEl.style.display = 'inline';
    loaderEl.style.display = 'none';
  }
}

function renderCheckoutSummary() {
  const list = document.getElementById('checkout-items');
  const totalEl = document.getElementById('checkout-total');
  if (!list) return;
  if (cart.length === 0) {
    list.innerHTML = '<p style="font-size:0.9rem;color:var(--muted);">Your cart is empty.</p>';
    if (totalEl) totalEl.textContent = formatPrice(0);
    return;
  }
  list.innerHTML = cart.map(i => `
    <div class="order-item-row">
      <span class="name">${i.name} × ${i.qty}</span>
      <span class="price">${formatPrice(i.price * i.qty)}</span>
    </div>
  `).join('') + `
    <div class="order-item-row">
      <span class="name">Delivery</span>
      <span class="price">${getDeliveryFee() === 0 ? 'Free' : formatPrice(getDeliveryFee())}</span>
    </div>`;
  if (totalEl) totalEl.textContent = formatPrice(getGrandTotal());
}

/* ---------- Order helpers ---------- */
function generateOrderNumber() {
  const date = new Date();
  const day = String(date.getDate()).padStart(2, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const random = Math.floor(100000 + Math.random() * 900000);
  return `AS${month}${day}${random}`;
}

function saveLastOrder(order) {
  localStorage.setItem(STORAGE_KEY_ORDER, JSON.stringify(order));
}

function showToast(message, type = 'success') {
  let toast = document.getElementById('app-toast');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'app-toast';
    toast.className = 'toast';
    document.body.appendChild(toast);
  }
  toast.className = `toast toast--${type}`;
  toast.innerHTML = `<span>${message}</span>`;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 3500);
}
/* ---------- Confirmation page ---------- */
function renderConfirmation() {
  const params = new URLSearchParams(window.location.search);
  const orderId = params.get('order');
  const order = orderId ? JSON.parse(localStorage.getItem(STORAGE_KEY_ORDER) || 'null') : null;

  if (!order || order.id !== orderId) {
    document.body.innerHTML = `
      <section class="confirmation-hero"><div class="container">
        <h1>Order Not Found</h1>
        <p>We could not locate that order. Please return to the homepage.</p>
        <a href="index.html" class="btn btn--primary">Go Home</a>
      </div></section>`;
    return;
  }

  const paid = order.paymentStatus === 'paid';
  document.getElementById('confirm-order-number').textContent = order.id;
  document.getElementById('confirm-payment-badge').className = `payment-badge ${paid ? 'paid' : 'cod'}`;
  document.getElementById('confirm-payment-badge').textContent = paid ? 'Verified · Paid via Paystack' : 'Cash on Delivery';
  document.getElementById('confirm-total').textContent = formatPrice(order.total);
  document.getElementById('confirm-items-total').textContent = formatPrice(order.total);

  const date = new Date(order.date).toLocaleString('en-GH', {
    weekday: 'long', year: 'numeric', month: 'long', day: 'numeric',
    hour: '2-digit', minute: '2-digit'
  });
  document.getElementById('confirm-date').textContent = date;
  document.getElementById('confirm-customer').textContent = order.customer.name;
  document.getElementById('confirm-phone').textContent = order.customer.phone;
  document.getElementById('confirm-email').textContent = order.customer.email;

  const orderTypeLabel = order.orderType === 'delivery' ? 'Delivery' : 'Pickup';
  document.getElementById('confirm-order-type').textContent = orderTypeLabel;
  document.getElementById('confirm-order-number-sidebar').textContent = order.id;
  document.getElementById('confirm-payment-sidebar').textContent = paid ? 'Card / Mobile Money (Paystack)' : 'Cash on Delivery';

  const deliveryBlock = document.getElementById('confirm-delivery-info');
  if (order.orderType === 'delivery') {
    deliveryBlock.style.display = 'block';
    document.getElementById('confirm-location').textContent = order.delivery.location;
    document.getElementById('confirm-landmark').textContent = order.delivery.landmark || '—';
    document.getElementById('confirm-notes').textContent = order.delivery.notes || '—';
  } else {
    deliveryBlock.style.display = 'none';
  }

  const itemsList = document.getElementById('confirm-items');
  itemsList.innerHTML = order.items.map(i => `
    <div class="confirm-item">
      <div class="confirm-item-info">
        <h4>${i.name}</h4>
        <p>${formatPrice(i.price)} × ${i.qty}</p>
      </div>
      <span class="line-total">${formatPrice(i.price * i.qty)}</span>
    </div>
  `).join('');
}

/* ---------- Download Receipt (PDF via jsPDF) ---------- */
function downloadReceipt(order) {
  // Check if jsPDF is available (UMD build exposes window.jspdf.jsPDF or window.jsPDF)
  const jsPDFCtor = window.jspdf?.jsPDF || window.jsPDF;
  if (!jsPDFCtor) {
    showToast('PDF library not loaded. Please refresh and try again.', 'error');
    return;
  }

  const doc = new jsPDFCtor();

  const date = new Date(order.date).toLocaleString('en-GH', {
    weekday: 'long', year: 'numeric', month: 'long', day: 'numeric',
    hour: '2-digit', minute: '2-digit'
  });
  const orderTypeLabel = order.orderType === 'delivery' ? 'Delivery' : 'Pickup';
  const paymentLabel = order.paymentStatus === 'paid' ? 'Card / Mobile Money (Paystack)' : 'Cash on Delivery';

  // Colors
  const charcoal = '#1C1B19';
  const terracotta = '#B85042';
  const muted = '#6E695F';
  const cream = '#F7F4EF';

  let y = 20;
  const left = 20;
  const right = 190;
  const pageWidth = 210;

  // Header background
  doc.setFillColor(terracotta);
  doc.rect(0, 0, pageWidth, 35, 'F');

  // Logo / Title
  doc.setTextColor('#FFFFFF');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(20);
  doc.text('ACCRA SAVOUR', pageWidth / 2, 15, { align: 'center' });
  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.text('RECEIPT', pageWidth / 2, 25, { align: 'center' });

  // Restaurant info
  y = 45;
  doc.setTextColor(charcoal);
  doc.setFontSize(11);
  doc.setFont('helvetica', 'bold');
  doc.text('Accra Savour', left, y);
  y += 6;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(muted);
  doc.text('East Legon, Accra, Ghana', left, y);
  y += 5;
  doc.text('Victoria', left, y);
  y += 5;
  doc.text('0242924665', left, y);
  y += 5;
  doc.text('Victoria8@gmail.com', left, y);

  // Separator
  y += 8;
  doc.setDrawColor(terracotta);
  doc.setLineWidth(0.5);
  doc.line(left, y, right, y);

  // Order details
  y += 8;
  doc.setTextColor(charcoal);
  doc.setFontSize(10);
  doc.setFont('helvetica', 'bold');
  doc.text('ORDER DETAILS', left, y);
  y += 6;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(muted);
  doc.text('Order ID:', left, y);
  doc.setTextColor(charcoal);
  doc.setFont('helvetica', 'bold');
  doc.text(order.id, left + 25, y);
  y += 5;
  doc.setTextColor(muted);
  doc.setFont('helvetica', 'normal');
  doc.text('Date/Time:', left, y);
  doc.setTextColor(charcoal);
  doc.setFont('helvetica', 'normal');
  doc.text(date, left + 25, y);
  y += 5;
  doc.setTextColor(muted);
  doc.text('Order Type:', left, y);
  doc.setTextColor(charcoal);
  doc.text(orderTypeLabel, left + 25, y);
  y += 5;
  doc.setTextColor(muted);
  doc.text('Payment:', left, y);
  doc.setTextColor(charcoal);
  doc.text(paymentLabel, left + 25, y);
  if (order.paymentReference) {
    y += 5;
    doc.setTextColor(muted);
    doc.text('Reference:', left, y);
    doc.setTextColor(charcoal);
    doc.setFontSize(8);
    doc.text(order.paymentReference, left + 25, y);
    doc.setFontSize(9);
  }

  // Separator
  y += 8;
  doc.setDrawColor('#D9D4C7');
  doc.line(left, y, right, y);

  // Items header
  y += 6;
  doc.setTextColor(charcoal);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.text('ITEMS ORDERED', left, y);
  y += 6;

  // Column headers
  doc.setFontSize(8);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(muted);
  doc.text('ITEM', left, y);
  doc.text('QTY', left + 110, y);
  doc.text('PRICE', left + 130, y);
  doc.text('TOTAL', right - 10, y, { align: 'right' });

  y += 4;
  doc.setDrawColor('#D9D4C7');
  doc.line(left, y, right, y);

  // Items
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(charcoal);
  order.items.forEach(item => {
    y += 5;
    const itemTotal = item.price * item.qty;
    doc.setFontSize(8);
    doc.text(item.name, left, y);
    doc.setTextColor(muted);
    doc.text(`x${item.qty}`, left + 110, y);
    doc.text(formatPrice(item.price), left + 130, y);
    doc.setTextColor(charcoal);
    doc.setFont('helvetica', 'bold');
    doc.text(formatPrice(itemTotal), right - 10, y, { align: 'right' });
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(charcoal);
  });

  // Separator before totals
  y += 6;
  doc.setDrawColor('#D9D4C7');
  doc.line(left, y, right, y);

  // Totals
  y += 6;
  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(muted);
  doc.text('Subtotal:', left, y);
  doc.setTextColor(charcoal);
  doc.setFont('helvetica', 'bold');
  doc.text(formatPrice(order.subtotal), right - 10, y, { align: 'right' });

  y += 6;
  doc.setTextColor(muted);
  doc.setFont('helvetica', 'normal');
  doc.text('Delivery Fee:', left, y);
  doc.setTextColor(charcoal);
  doc.setFont('helvetica', 'bold');
  doc.text(getDeliveryFee() === 0 ? 'Free' : formatPrice(getDeliveryFee()), right - 10, y, { align: 'right' });

  y += 4;
  doc.setDrawColor(terracotta);
  doc.setLineWidth(0.5);
  doc.line(left + 80, y, right, y);

  y += 6;
  doc.setFontSize(11);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(charcoal);
  doc.text('TOTAL:', left, y);
  doc.setTextColor(terracotta);
  doc.text(formatPrice(order.total), right - 10, y, { align: 'right' });

  // Footer
  y += 15;
  doc.setDrawColor(terracotta);
  doc.setLineWidth(0.5);
  doc.line(left, y, right, y);
  y += 8;
  doc.setFontSize(9);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(terracotta);
  doc.text('Thank you for choosing Accra Savour!', pageWidth / 2, y, { align: 'center' });

  // Save the PDF
  const filename = `Accra-Savour-Receipt-${order.id}.pdf`;
  doc.save(filename);
  showToast('PDF receipt downloaded successfully', 'success');
}

const downloadBtn = document.getElementById('download-receipt-btn');
if (downloadBtn) {
  downloadBtn.addEventListener('click', () => {
    const params = new URLSearchParams(window.location.search);
    const orderId = params.get('order');
    const order = orderId ? JSON.parse(localStorage.getItem(STORAGE_KEY_ORDER) || 'null') : null;
    if (order && order.id === orderId) {
      downloadReceipt(order);
    } else {
      showToast('Order not found', 'error');
    }
  });
}

const continueBtn = document.getElementById('continue-shopping');
if (continueBtn) {
  continueBtn.addEventListener('click', () => {
    window.location.href = 'menu.html';
  });
}

/* ---------- Mobile menu ---------- */
function initMobileMenu() {
  const btn = document.getElementById('mobile-menu-btn');
  const nav = document.getElementById('main-nav');
  if (!btn || !nav) return;

  const toggle = () => {
    const isOpen = btn.classList.toggle('open');
    nav.classList.toggle('open', isOpen);
    btn.setAttribute('aria-expanded', isOpen);
    btn.setAttribute('aria-label', isOpen ? 'Close menu' : 'Open menu');
  };

  btn.addEventListener('click', toggle);

  // Close menu when clicking a link (for single-page nav or page change)
  nav.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
      btn.classList.remove('open');
      nav.classList.remove('open');
      btn.setAttribute('aria-expanded', 'false');
      btn.setAttribute('aria-label', 'Open menu');
    });
  });

  // Close on Escape
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && nav.classList.contains('open')) {
      btn.classList.remove('open');
      nav.classList.remove('open');
      btn.setAttribute('aria-expanded', 'false');
      btn.setAttribute('aria-label', 'Open menu');
    }
  });
}

/* ---------- Reservation modal ---------- */
function initReservationModal() {
  const openers = document.querySelectorAll('[data-open-modal]');
  const closer = document.getElementById('modal-close');
  const overlay = document.getElementById('reservation-modal');
  const form = document.getElementById('reservation-form');
  const success = document.getElementById('reservation-success');
  if (!openers.length || !overlay) return;

  const openModal = () => { overlay.classList.add('open'); };
  const closeModal = () => { overlay.classList.remove('open'); success.classList.remove('open'); form.reset(); };

  openers.forEach(op => op.addEventListener('click', openModal));
  closer.addEventListener('click', closeModal);
  overlay.addEventListener('click', (e) => { if (e.target === overlay) closeModal(); });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    let valid = true;
    form.querySelectorAll('input[required], select[required]').forEach(input => {
      const group = input.closest('.form-group');
      if (!input.value.trim()) {
        input.classList.add('error');
        const msg = group.querySelector('.error-msg');
        if (msg) msg.classList.add('visible');
        valid = false;
      } else {
        input.classList.remove('error');
        const msg = group.querySelector('.error-msg');
        if (msg) msg.classList.remove('visible');
      }
    });
    if (!valid) {
      showToast('Please complete all required fields', 'error');
      return;
    }
    const reservation = {
      name: form['res-name'].value,
      phone: form['res-phone'].value,
      email: form['res-email'].value,
      date: form['res-date'].value,
      time: form['res-time'].value,
      guests: form['res-guests'].value
    };
    localStorage.setItem('accrasavour_reservation', JSON.stringify(reservation));
    form.style.display = 'none';
    success.classList.add('open');
    showToast('Reservation confirmed for Accra Savour, East Legon, Accra, Ghana. We\'ll contact you at ' + reservation.phone + ' or ' + reservation.email + ' shortly.', 'success');
  });
}

/* ---------- App init ---------- */
function initApp() {
  updateCartBadge();
  renderCartSidebarTotal();
  initMobileMenu();
  initReservationModal();
  updateAuthNav(); // Initialize auth nav on all pages

  const path = window.location.pathname.split('/').pop() || 'index.html';
  if (path === 'index.html' || path === '') {
    renderHomepage();
  } else if (path === 'menu.html') {
    renderFilterTabs();
    renderMenu('all');
  } else if (path === 'cart.html') {
    renderCart();
  } else if (path === 'checkout.html') {
    initCheckout();
    initCheckoutAuth(); // Prefill user data if logged in
  } else if (path === 'confirmation.html') {
    renderConfirmation();
  } else if (path === 'signup.html') {
    initAuthPage(); // Initialize signup/login forms
  }
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initApp);
} else {
  initApp();
}

/* ---------- Authentication ---------- */

// Get all registered users
function getUsers() {
  return JSON.parse(localStorage.getItem(STORAGE_KEY_USERS)) || [];
}

// Save users array
function saveUsers(users) {
  localStorage.setItem(STORAGE_KEY_USERS, JSON.stringify(users));
}

// Get current logged-in user
function getCurrentUser() {
  const userJson = localStorage.getItem(STORAGE_KEY_CURRENT_USER);
  if (!userJson) return null;
  try {
    return JSON.parse(userJson);
  } catch {
    return null;
  }
}

// Set current user (login)
function setCurrentUser(user) {
  if (user) {
    // Store minimal user info (no password)
    const { password, ...safeUser } = user;
    localStorage.setItem(STORAGE_KEY_CURRENT_USER, JSON.stringify(safeUser));
  } else {
    localStorage.removeItem(STORAGE_KEY_CURRENT_USER);
  }
}

// Register a new user
function registerUser(userData) {
  const users = getUsers();

  // Check for duplicate email
  if (users.some(u => u.email.toLowerCase() === userData.email.toLowerCase())) {
    throw new Error('An account with this email already exists');
  }

  // Create new user
  const newUser = {
    id: Date.now().toString(),
    firstName: userData.firstName.trim(),
    lastName: userData.lastName.trim(),
    email: userData.email.toLowerCase().trim(),
    phone: userData.phone.trim(),
    password: userData.password, // In production, this should be hashed
    createdAt: new Date().toISOString()
  };

  users.push(newUser);
  saveUsers(users);

  // Auto-login after registration
  setCurrentUser(newUser);
  updateAuthNav();

  return newUser;
}

// Login user
function loginUser(email, password) {
  const users = getUsers();
  const user = users.find(u => u.email === email.toLowerCase().trim() && u.password === password);

  if (!user) {
    throw new Error('Invalid email or password');
  }

  setCurrentUser(user);
  updateAuthNav();

  return user;
}

// Logout user
function logoutUser() {
  localStorage.removeItem(STORAGE_KEY_CURRENT_USER);
  updateAuthNav();
}

// Update navigation to show auth state
function updateAuthNav() {
  const nav = document.getElementById('main-nav');
  if (!nav) return;

  const user = getCurrentUser();

  // Remove existing auth elements
  const existingAuth = nav.querySelector('.nav-auth');
  if (existingAuth) existingAuth.remove();
  const existingUser = nav.querySelector('.nav-user');
  if (existingUser) existingUser.remove();

  if (user) {
    // Show logged-in state
    const userNav = document.createElement('div');
    userNav.className = 'nav-user';
    userNav.innerHTML = `
      <span class="user-name">Hi, ${user.firstName}</span>
      <button type="button" class="btn-logout" id="logout-btn">Log Out</button>
    `;
    nav.appendChild(userNav);

    // Add logout handler
    const logoutBtn = userNav.querySelector('#logout-btn');
    if (logoutBtn) {
      logoutBtn.addEventListener('click', () => {
        logoutUser();
        // If on signup page, update forms
        if (window.location.pathname.includes('signup.html')) {
          updateAuthForms();
        }
        // If on checkout page, clear prefill
        if (window.location.pathname.includes('checkout.html')) {
          clearCheckoutPrefill();
        }
      });
    }
  } else {
    // Show Sign Up link
    const authNav = document.createElement('div');
    authNav.className = 'nav-auth';
    authNav.innerHTML = `
      <a href="signup.html" class="nav-link">Sign Up</a>
    `;
    nav.appendChild(authNav);
  }
}

// Update auth forms on signup page based on login state
function updateAuthForms() {
  const user = getCurrentUser();
  const signupForm = document.getElementById('signup-form');
  const loginForm = document.getElementById('login-form');
  const switchText = document.getElementById('switch-text');
  const switchBtn = document.getElementById('switch-mode');
  const tabs = document.querySelectorAll('.auth-tab');

  if (user) {
    // User is logged in - redirect or show message
    if (window.location.pathname.includes('signup.html')) {
      window.location.href = 'index.html';
    }
  }
}

// Prefill checkout form with logged-in user data
function prefillCheckoutFields() {
  const user = getCurrentUser();
  if (!user) return;

  const nameInput = document.querySelector('input[name="customer-name"]');
  const emailInput = document.querySelector('input[name="customer-email"]');
  const phoneInput = document.querySelector('input[name="customer-phone"]');

  if (nameInput) nameInput.value = `${user.firstName} ${user.lastName}`;
  if (emailInput) emailInput.value = user.email;
  if (phoneInput) phoneInput.value = user.phone;
}

// Clear checkout prefill (on logout)
function clearCheckoutPrefill() {
  const nameInput = document.querySelector('input[name="customer-name"]');
  const emailInput = document.querySelector('input[name="customer-email"]');
  const phoneInput = document.querySelector('input[name="customer-phone"]');

  if (nameInput) nameInput.value = '';
  if (emailInput) emailInput.value = '';
  if (phoneInput) phoneInput.value = '';
}

// Initialize auth on signup page
function initAuthPage() {
  const signupForm = document.getElementById('signup-form');
  const loginForm = document.getElementById('login-form');
  const tabSignup = document.getElementById('tab-signup');
  const tabLogin = document.getElementById('tab-login');
  const switchBtn = document.getElementById('switch-mode');
  const passwordToggles = document.querySelectorAll('.password-toggle');
  const googleBtn = document.getElementById('google-signin');

  if (!signupForm || !loginForm) return; // Not on signup page

  // Check if already logged in
  const user = getCurrentUser();
  if (user) {
    window.location.href = 'index.html';
    return;
  }

  // Tab switching
  function showTab(mode) {
    if (mode === 'signup') {
      signupForm.classList.remove('hidden');
      loginForm.classList.add('hidden');
      tabSignup.classList.add('active');
      tabSignup.setAttribute('aria-selected', 'true');
      tabLogin.classList.remove('active');
      tabLogin.setAttribute('aria-selected', 'false');
      if (switchText) switchText.textContent = 'Already have an account?';
      if (switchBtn) switchBtn.textContent = 'Log In';
    } else {
      loginForm.classList.remove('hidden');
      signupForm.classList.add('hidden');
      tabLogin.classList.add('active');
      tabLogin.setAttribute('aria-selected', 'true');
      tabSignup.classList.remove('active');
      tabSignup.setAttribute('aria-selected', 'false');
      if (switchText) switchText.textContent = "Don't have an account?";
      if (switchBtn) switchBtn.textContent = 'Sign Up';
    }
    clearErrors();
  }

  tabSignup?.addEventListener('click', () => showTab('signup'));
  tabLogin?.addEventListener('click', () => showTab('login'));
  switchBtn?.addEventListener('click', () => {
    const isSignup = !signupForm.classList.contains('hidden');
    showTab(isSignup ? 'login' : 'signup');
  });

  // Password toggle
  passwordToggles.forEach(toggle => {
    toggle.addEventListener('click', () => {
      const targetId = toggle.dataset.target;
      const input = document.getElementById(targetId);
      if (!input) return;

      const isPassword = input.type === 'password';
      input.type = isPassword ? 'text' : 'password';
      toggle.setAttribute('aria-expanded', isPassword);
      toggle.setAttribute('aria-label', isPassword ? 'Hide password' : 'Show password');
    });
  });

  // Google sign-in (placeholder)
  googleBtn?.addEventListener('click', () => {
    showToast('Google Sign-In would be implemented with Firebase Auth or similar', 'info');
  });

  // Sign up form submission
  signupForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    clearErrors();

    const formData = new FormData(signupForm);
    const data = {
      firstName: formData.get('firstName'),
      lastName: formData.get('lastName'),
      email: formData.get('email'),
      phone: formData.get('phone'),
      password: formData.get('password'),
      confirmPassword: formData.get('confirmPassword')
    };

    // Validation
    let valid = true;

    if (!data.firstName.trim()) {
      showError('signup-firstname', 'Please enter your first name');
      valid = false;
    }
    if (!data.lastName.trim()) {
      showError('signup-lastname', 'Please enter your last name');
      valid = false;
    }
    if (!data.email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) {
      showError('signup-email', 'Please enter a valid email address');
      valid = false;
    }
    if (!data.phone.trim()) {
      showError('signup-phone', 'Please enter your phone number');
      valid = false;
    }
    if (data.password.length < 6) {
      showError('signup-password', 'Password must be at least 6 characters');
      valid = false;
    }
    if (data.password !== data.confirmPassword) {
      showError('signup-confirm', 'Passwords do not match');
      valid = false;
    }
    const termsCheckbox = signupForm.querySelector('input[name="terms"]');
    if (!termsCheckbox?.checked) {
      showError('signup-terms', 'You must accept the terms to continue');
      valid = false;
    }

    if (!valid) return;

    const submitBtn = document.getElementById('signup-submit');
    const btnText = submitBtn.querySelector('.btn-text');
    const btnLoader = submitBtn.querySelector('.btn-loader');

    setLoading(submitBtn, btnText, btnLoader, true);

    try {
      // Small delay for UX
      await new Promise(r => setTimeout(r, 500));
      registerUser(data);
      showToast('Account created successfully! Welcome to Accra Savour.', 'success');
      setTimeout(() => {
        window.location.href = 'index.html';
      }, 1000);
    } catch (err) {
      showError('signup-email', err.message);
    } finally {
      setLoading(submitBtn, btnText, btnLoader, false);
    }
  });

  // Login form submission
  loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    clearErrors();

    const formData = new FormData(loginForm);
    const email = formData.get('email');
    const password = formData.get('password');
    const remember = formData.get('remember');

    // Validation
    let valid = true;

    if (!email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      showError('login-email', 'Please enter a valid email address');
      valid = false;
    }
    if (!password) {
      showError('login-password', 'Invalid email or password');
      valid = false;
    }

    if (!valid) return;

    const submitBtn = document.getElementById('login-submit');
    const btnText = submitBtn.querySelector('.btn-text');
    const btnLoader = submitBtn.querySelector('.btn-loader');

    setLoading(submitBtn, btnText, btnLoader, true);

    try {
      await new Promise(r => setTimeout(r, 500));
      loginUser(email, password);
      showToast(`Welcome back, ${getCurrentUser().firstName}!`, 'success');
      setTimeout(() => {
        window.location.href = 'index.html';
      }, 800);
    } catch (err) {
      showError('login-password', err.message);
    } finally {
      setLoading(submitBtn, btnText, btnLoader, false);
    }
  });

  // Helper functions
  function showError(fieldId, message) {
    const input = document.getElementById(fieldId);
    const errorEl = document.getElementById(fieldId + '-error');
    if (input) input.classList.add('error');
    if (errorEl) {
      errorEl.textContent = message;
      errorEl.classList.add('visible');
    }
  }

  function clearErrors() {
    document.querySelectorAll('.auth-form input.error').forEach(el => el.classList.remove('error'));
    document.querySelectorAll('.auth-form .error-msg.visible').forEach(el => el.classList.remove('visible'));
  }
}

// Initialize checkout prefill
function initCheckoutAuth() {
  if (!window.location.pathname.includes('checkout.html')) return;
  prefillCheckoutFields();
}

// Re-export updateAuthNav for use in initApp
// (already defined above)