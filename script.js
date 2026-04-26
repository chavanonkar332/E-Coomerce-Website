// ==========================================
// ONKAR E-COM - SCRIPT.JS
// Complete E-Commerce Logic (No Backend)
// ==========================================

// ==========================================
// PRODUCT DATA
// ==========================================
const products = [
  { id: 1, name: "Wireless Noise-Cancelling Headphones", category: "Electronics", price: 12999, image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400&h=400&fit=crop", description: "Premium over-ear headphones with active noise cancellation, 30-hour battery life, and studio-quality sound." },
  { id: 2, name: "Smart Fitness Watch Pro", category: "Electronics", price: 8999, image: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400&h=400&fit=crop", description: "Advanced fitness tracking with heart rate monitor, GPS, sleep analysis, and 7-day battery life." },
  { id: 3, name: "Men's Classic Leather Jacket", category: "Fashion", price: 5499, image: "https://images.unsplash.com/photo-1551028719-00167b16eac5?w=400&h=400&fit=crop", description: "Genuine leather jacket with quilted lining, zip pockets, and timeless design for any occasion." },
  { id: 4, name: "Running Shoes Ultra Boost", category: "Sports", price: 7999, image: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=400&h=400&fit=crop", description: "Lightweight running shoes with responsive cushioning, breathable mesh upper, and durable rubber outsole." },
  { id: 5, name: "Modern Velvet Sofa", category: "Home", price: 24999, image: "https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=400&h=400&fit=crop", description: "Luxurious 3-seater velvet sofa with solid wood legs, deep seating, and stain-resistant fabric." },
  { id: 6, name: "4K Ultra HD Smart TV 55\"", category: "Electronics", price: 42999, image: "https://images.unsplash.com/photo-1593784991095-a205069470b6?w=400&h=400&fit=crop", description: "Stunning 4K display with HDR, built-in streaming apps, voice control, and cinematic sound." },
  { id: 7, name: "Women's Floral Summer Dress", category: "Fashion", price: 2499, image: "https://images.unsplash.com/photo-1496747611176-843222e1e57c?w=400&h=400&fit=crop", description: "Breathable cotton dress with vibrant floral print, adjustable waist, and comfortable flowy fit." },
  { id: 8, name: "Yoga Mat Premium", category: "Sports", price: 1499, image: "https://images.unsplash.com/photo-1601925260368-ae2f83cf8b7f?w=400&h=400&fit=crop", description: "Extra-thick non-slip yoga mat with alignment lines, carrying strap, and eco-friendly TPE material." },
  { id: 9, name: "Ceramic Table Lamp Set", category: "Home", price: 3299, image: "https://images.unsplash.com/photo-1565814329452-e1efa11c5b89?w=400&h=400&fit=crop", description: "Elegant ceramic lamps with fabric shades, perfect for bedroom or living room ambient lighting." },
  { id: 10, name: "Wireless Bluetooth Speaker", category: "Electronics", price: 3999, image: "https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=400&h=400&fit=crop", description: "Portable 360-degree sound with deep bass, waterproof design, and 12-hour playtime." },
  { id: 11, name: "Minimalist Backpack", category: "Fashion", price: 2999, image: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=400&h=400&fit=crop", description: "Water-resistant laptop backpack with USB charging port, anti-theft pocket, and ergonomic straps." },
  { id: 12, name: "Dumbbell Set 20kg", category: "Sports", price: 4499, image: "https://images.unsplash.com/photo-1583454110551-21f2fa2afe61?w=400&h=400&fit=crop", description: "Adjustable cast iron dumbbells with quick-lock handles, perfect for home gym workouts." }
];

// ==========================================
// STATE
// ==========================================
let cart = JSON.parse(localStorage.getItem('onkar_cart')) || [];
let wishlist = JSON.parse(localStorage.getItem('onkar_wishlist')) || [];
let orders = JSON.parse(localStorage.getItem('onkar_orders')) || [];
let currentUser = JSON.parse(localStorage.getItem('onkar_currentUser')) || null;
let users = JSON.parse(localStorage.getItem('onkar_users')) || [];
let activeCategory = 'All';
let maxPriceFilter = 50000;
let searchQuery = '';

// ==========================================
// INIT
// ==========================================
document.addEventListener('DOMContentLoaded', () => {
  init();
});

function init() {
  showSkeletons();
  setTimeout(() => {
    renderProducts();
    updateCartUI();
    updateWishlistUI();
    updateAuthUI();
    renderOrders();
  }, 600);
  setupEventListeners();
}

function showSkeletons() {
  const grid = document.getElementById('products-grid');
  grid.innerHTML = Array(8).fill(0).map(() => `
    <div class="skeleton">
      <div class="skeleton skeleton-image"></div>
      <div class="skeleton skeleton-text short"></div>
      <div class="skeleton skeleton-text"></div>
    </div>
  `).join('');
}

// ==========================================
// PRODUCTS & RENDERING
// ==========================================
function renderProducts() {
  const grid = document.getElementById('products-grid');
  const filtered = getFilteredProducts();

  if (filtered.length === 0) {
    grid.innerHTML = '';
    document.getElementById('no-products').classList.remove('hidden');
    return;
  }

  document.getElementById('no-products').classList.add('hidden');
  grid.innerHTML = filtered.map(p => createProductCard(p)).join('');
}

function getFilteredProducts() {
  return products.filter(p => {
    const matchCategory = activeCategory === 'All' || p.category === activeCategory;
    const matchPrice = p.price <= maxPriceFilter;
    const matchSearch = !searchQuery || p.name.toLowerCase().includes(searchQuery.toLowerCase()) || p.category.toLowerCase().includes(searchQuery.toLowerCase());
    return matchCategory && matchPrice && matchSearch;
  });
}

function createProductCard(product) {
  const inWishlist = isInWishlist(product.id);
  return `
    <div class="product-card" onclick="openProductModal(${product.id})">
      <div class="product-image">
        <img src="${product.image}" alt="${product.name}" loading="lazy">
        <button class="wishlist-btn ${inWishlist ? 'active' : ''}" onclick="event.stopPropagation(); toggleWishlist(${product.id})">
          <i class="fas fa-heart"></i>
        </button>
      </div>
      <div class="product-info">
        <div class="product-category">${product.category}</div>
        <h3 class="product-name">${product.name}</h3>
        <div class="product-price">₹${product.price.toLocaleString()}</div>
        <button class="add-to-cart" onclick="event.stopPropagation(); addToCart(${product.id})">
          <i class="fas fa-shopping-cart"></i> Add to Cart
        </button>
      </div>
    </div>
  `;
}

// ==========================================
// SEARCH & FILTER
// ==========================================
function filterByCategory(category) {
  activeCategory = category;
  document.querySelectorAll('.filter-btn').forEach(btn => {
    btn.classList.toggle('active', btn.textContent === category || (category === 'All' && btn.textContent === 'All'));
  });
  renderProducts();
}

function filterByPrice(price) {
  maxPriceFilter = parseInt(price);
  document.getElementById('price-value').textContent = price;
  renderProducts();
}

function handleSearch(query) {
  searchQuery = query;
  renderProducts();
}

// ==========================================
// CART
// ==========================================
function addToCart(productId) {
  const product = products.find(p => p.id === productId);
  const existing = cart.find(item => item.id === productId);

  if (existing) {
    existing.quantity += 1;
  } else {
    cart.push({ ...product, quantity: 1 });
  }

  saveCart();
  updateCartUI();
  showToast(`${product.name} added to cart!`, 'success');
}

function removeFromCart(productId) {
  cart = cart.filter(item => item.id !== productId);
  saveCart();
  updateCartUI();
}

function updateQuantity(productId, delta) {
  const item = cart.find(item => item.id === productId);
  if (!item) return;

  item.quantity += delta;
  if (item.quantity <= 0) {
    removeFromCart(productId);
    return;
  }

  saveCart();
  updateCartUI();
}

function saveCart() {
  localStorage.setItem('onkar_cart', JSON.stringify(cart));
}

function calculateTotal() {
  return cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
}

function toggleCart() {
  const overlay = document.getElementById('cart-overlay');
  const drawer = document.getElementById('cart-drawer');
  const isOpen = drawer.classList.contains('active');

  if (isOpen) {
    overlay.classList.remove('active');
    drawer.classList.remove('active');
  } else {
    renderCart();
    overlay.classList.add('active');
    drawer.classList.add('active');
  }
}

function renderCart() {
  const container = document.getElementById('cart-items');
  const totalEl = document.getElementById('cart-total-price');

  if (cart.length === 0) {
    container.innerHTML = `
      <div class="empty-cart">
        <i class="fas fa-shopping-cart"></i>
        <p>Your cart is empty</p>
      </div>
    `;
    totalEl.textContent = '₹0';
    return;
  }

  container.innerHTML = cart.map(item => `
    <div class="cart-item">
      <img src="${item.image}" alt="${item.name}">
      <div class="cart-item-info">
        <h4>${item.name}</h4>
        <p>₹${item.price.toLocaleString()}</p>
        <div class="cart-item-actions">
          <button class="qty-btn" onclick="updateQuantity(${item.id}, -1)">-</button>
          <span>${item.quantity}</span>
          <button class="qty-btn" onclick="updateQuantity(${item.id}, 1)">+</button>
          <button class="remove-btn" onclick="removeFromCart(${item.id})"><i class="fas fa-trash"></i></button>
        </div>
      </div>
    </div>
  `).join('');

  totalEl.textContent = `₹${calculateTotal().toLocaleString()}`;
}

function updateCartUI() {
  const badge = document.getElementById('cart-badge');
  const count = cart.reduce((sum, item) => sum + item.quantity, 0);
  badge.textContent = count;
  badge.style.display = count > 0 ? 'flex' : 'none';
}

// ==========================================
// WISHLIST
// ==========================================
function toggleWishlist(productId) {
  const index = wishlist.indexOf(productId);
  const product = products.find(p => p.id === productId);

  if (index > -1) {
    wishlist.splice(index, 1);
    showToast('Removed from wishlist', 'info');
  } else {
    wishlist.push(productId);
    showToast('Added to wishlist!', 'success');
  }

  saveWishlist();
  updateWishlistUI();
  renderProducts();
  renderWishlist();
}

function isInWishlist(productId) {
  return wishlist.includes(productId);
}

function saveWishlist() {
  localStorage.setItem('onkar_wishlist', JSON.stringify(wishlist));
}

function updateWishlistUI() {
  const badge = document.getElementById('wishlist-badge');
  badge.textContent = wishlist.length;
  badge.style.display = wishlist.length > 0 ? 'flex' : 'none';
}

function renderWishlist() {
  const grid = document.getElementById('wishlist-grid');
  const empty = document.getElementById('empty-wishlist');

  if (wishlist.length === 0) {
    grid.innerHTML = '';
    empty.classList.remove('hidden');
    return;
  }

  empty.classList.add('hidden');
  const wishlistProducts = products.filter(p => wishlist.includes(p.id));
  grid.innerHTML = wishlistProducts.map(p => createProductCard(p)).join('');
}

// ==========================================
// AUTHENTICATION
// ==========================================
function handleLogin(e) {
  e.preventDefault();
  const email = document.getElementById('login-email').value.trim();
  const password = document.getElementById('login-password').value;

  const user = users.find(u => u.email === email && u.password === password);
  if (!user) {
    showToast('Invalid email or password', 'error');
    return;
  }

  currentUser = user;
  localStorage.setItem('onkar_currentUser', JSON.stringify(currentUser));
  updateAuthUI();
  closeAuthModal();
  showToast(`Welcome back, ${user.name}!`, 'success');
}

function handleSignup(e) {
  e.preventDefault();
  const name = document.getElementById('signup-name').value.trim();
  const email = document.getElementById('signup-email').value.trim();
  const password = document.getElementById('signup-password').value;

  if (users.find(u => u.email === email)) {
    showToast('Email already registered', 'error');
    return;
  }

  const newUser = { name, email, password, id: Date.now() };
  users.push(newUser);
  localStorage.setItem('onkar_users', JSON.stringify(users));

  currentUser = newUser;
  localStorage.setItem('onkar_currentUser', JSON.stringify(currentUser));
  updateAuthUI();
  closeAuthModal();
  showToast('Account created successfully!', 'success');
}

function logout() {
  currentUser = null;
  localStorage.removeItem('onkar_currentUser');
  updateAuthUI();
  showToast('Logged out successfully', 'info');
}

function updateAuthUI() {
  const authNav = document.getElementById('auth-nav');
  const profileNav = document.getElementById('profile-nav');
  const mobileAuth = document.getElementById('mobile-auth');
  const mobileLogout = document.getElementById('mobile-logout');

  if (currentUser) {
    authNav.classList.add('hidden');
    profileNav.classList.remove('hidden');
    if (mobileAuth) mobileAuth.classList.add('hidden');
    if (mobileLogout) mobileLogout.classList.remove('hidden');
  } else {
    authNav.classList.remove('hidden');
    profileNav.classList.add('hidden');
    if (mobileAuth) mobileAuth.classList.remove('hidden');
    if (mobileLogout) mobileLogout.classList.add('hidden');
  }
}

function switchAuthTab(tab) {
  document.querySelectorAll('.auth-tab').forEach(t => t.classList.toggle('active', t.textContent.toLowerCase().includes(tab)));
  document.getElementById('login-form').classList.toggle('hidden', tab !== 'login');
  document.getElementById('signup-form').classList.toggle('hidden', tab !== 'signup');
}

function openAuthModal() {
  document.getElementById('auth-modal-overlay').classList.add('active');
  document.getElementById('auth-modal').classList.add('active');
}

function closeAuthModal() {
  document.getElementById('auth-modal-overlay').classList.remove('active');
  document.getElementById('auth-modal').classList.remove('active');
}

// ==========================================
// CHECKOUT & ORDERS
// ==========================================
function openCheckout() {
  if (cart.length === 0) {
    showToast('Your cart is empty', 'error');
    return;
  }

  toggleCart();
  const modal = document.getElementById('checkout-modal');
  const overlay = document.getElementById('checkout-modal-overlay');
  const summary = document.getElementById('checkout-summary');

  const subtotal = calculateTotal();
  const shipping = subtotal > 10000 ? 0 : 99;
  const total = subtotal + shipping;

  summary.innerHTML = `
    <div class="summary-row"><span>Subtotal</span><span>₹${subtotal.toLocaleString()}</span></div>
    <div class="summary-row"><span>Shipping</span><span>${shipping === 0 ? 'Free' : '₹' + shipping}</span></div>
    <div class="summary-row total"><span>Total</span><span>₹${total.toLocaleString()}</span></div>
  `;

  // Update QR code with actual amount
  const qrImg = document.getElementById('qr-image');
  qrImg.src = `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=upi://pay?pa=onkar@upi&pn=OnkarECom&am=${total}`;

  overlay.classList.add('active');
  modal.classList.add('active');
}

function closeCheckout() {
  document.getElementById('checkout-modal-overlay').classList.remove('active');
  document.getElementById('checkout-modal').classList.remove('active');
}

function placeOrder() {
  const address = document.getElementById('delivery-address').value.trim();
  if (!address) {
    showToast('Please enter delivery address', 'error');
    return;
  }

  const paymentMethod = document.querySelector('input[name="payment"]:checked').value;
  const total = calculateTotal() + (calculateTotal() > 10000 ? 0 : 99);

  const order = {
    id: 'ORD-' + Date.now(),
    date: new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }),
    items: [...cart],
    total: total,
    address: address,
    payment: paymentMethod === 'upi' ? 'UPI / QR Code' : 'Cash on Delivery',
    status: 'placed'
  };

  orders.unshift(order);
  localStorage.setItem('onkar_orders', JSON.stringify(orders));

  // Clear cart
  cart = [];
  saveCart();
  updateCartUI();

  closeCheckout();
  showConfirmation(order);
  renderOrders();
}

function showConfirmation(order) {
  const modal = document.getElementById('confirmation-modal');
  const overlay = document.getElementById('confirmation-modal-overlay');
  const details = document.getElementById('confirmation-details');

  details.innerHTML = `
    <div class="summary-row"><span>Order ID</span><span>${order.id}</span></div>
    <div class="summary-row"><span>Amount Paid</span><span>₹${order.total.toLocaleString()}</span></div>
    <div class="summary-row"><span>Payment</span><span>${order.payment}</span></div>
  `;

  overlay.classList.add('active');
  modal.classList.add('active');
}

function closeConfirmation() {
  document.getElementById('confirmation-modal-overlay').classList.remove('active');
  document.getElementById('confirmation-modal').classList.remove('active');
}

function renderOrders() {
  const list = document.getElementById('orders-list');
  const empty = document.getElementById('empty-orders');

  if (orders.length === 0) {
    list.innerHTML = '';
    empty.classList.remove('hidden');
    return;
  }

  empty.classList.add('hidden');
  list.innerHTML = orders.map(order => `
    <div class="order-card">
      <div class="order-header">
        <div>
          <span class="order-id">${order.id}</span>
          <span class="order-date"> • ${order.date}</span>
        </div>
        <span class="order-status ${order.status}">${order.status}</span>
      </div>
      <div class="order-items">
        ${order.items.map(item => `
          <div class="order-item">
            <img src="${item.image}" alt="${item.name}">
            <div class="order-item-info">
              <h4>${item.name}</h4>
              <p>Qty: ${item.quantity} × ₹${item.price.toLocaleString()}</p>
            </div>
          </div>
        `).join('')}
      </div>
      <div class="order-total">Total: ₹${order.total.toLocaleString()}</div>
    </div>
  `).join('');
}

// ==========================================
// PRODUCT MODAL
// ==========================================
function openProductModal(productId) {
  const product = products.find(p => p.id === productId);
  const modal = document.getElementById('product-modal');
  const overlay = document.getElementById('product-modal-overlay');
  const detail = document.getElementById('product-detail');

  detail.innerHTML = `
    <div class="product-detail-image">
      <img src="${product.image}" alt="${product.name}">
    </div>
    <div class="product-detail-info">
      <div class="product-category">${product.category}</div>
      <h2>${product.name}</h2>
      <div class="price">₹${product.price.toLocaleString()}</div>
      <p class="description">${product.description}</p>
      <div class="detail-actions">
        <button class="btn-primary" onclick="addToCart(${product.id}); closeProductModal()">
          <i class="fas fa-shopping-cart"></i> Add to Cart
        </button>
        <button class="btn-secondary" onclick="toggleWishlist(${product.id})">
          <i class="fas fa-heart"></i> Wishlist
        </button>
      </div>
    </div>
  `;

  overlay.classList.add('active');
  modal.classList.add('active');
}

function closeProductModal() {
  document.getElementById('product-modal-overlay').classList.remove('active');
  document.getElementById('product-modal').classList.remove('active');
}

// ==========================================
// NAVIGATION & SECTIONS
// ==========================================
function showSection(sectionName) {
  document.querySelectorAll('.section').forEach(s => s.classList.remove('active'));
  document.querySelectorAll('.nav-links a').forEach(a => a.classList.remove('active'));

  const sectionMap = {
    'home': 'home-section',
    'shop': 'shop-section',
    'wishlist': 'wishlist-section',
    'orders': 'orders-section'
  };

  const sectionId = sectionMap[sectionName];
  if (sectionId) {
    document.getElementById(sectionId).classList.add('active');
  }

  // Update nav active state
  document.querySelectorAll('.nav-links a').forEach(a => {
    if (a.dataset.section === sectionName) a.classList.add('active');
  });

  // Special renders
  if (sectionName === 'wishlist') renderWishlist();
  if (sectionName === 'orders') renderOrders();
  if (sectionName === 'shop') renderProducts();

  window.scrollTo(0, 0);
}

// ==========================================
// TOAST NOTIFICATIONS
// ==========================================
function showToast(message, type = 'info') {
  const container = document.getElementById('toast-container');
  const icons = { success: 'fa-check-circle', error: 'fa-exclamation-circle', info: 'fa-info-circle' };

  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.innerHTML = `<i class="fas ${icons[type]}"></i><p>${message}</p>`;

  container.appendChild(toast);
  setTimeout(() => toast.remove(), 3000);
}

// ==========================================
// MOBILE MENU
// ==========================================
function toggleMobileMenu() {
  const hamburger = document.getElementById('hamburger');
  const menu = document.getElementById('mobile-menu');
  hamburger.classList.toggle('active');
  menu.classList.toggle('active');
}

// ==========================================
// EVENT LISTENERS
// ==========================================
function setupEventListeners() {
  // Search
  const searchInput = document.getElementById('search-input');
  let debounceTimer;
  searchInput.addEventListener('input', (e) => {
    clearTimeout(debounceTimer);
    debounceTimer = setTimeout(() => handleSearch(e.target.value), 300);
  });

  // Payment method toggle for QR
  document.querySelectorAll('input[name="payment"]').forEach(radio => {
    radio.addEventListener('change', (e) => {
      const qrSection = document.getElementById('qr-section');
      qrSection.style.display = e.target.value === 'upi' ? 'block' : 'none';
    });
  });

  // Hamburger
  document.getElementById('hamburger').addEventListener('click', toggleMobileMenu);

  // Close modals on escape
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeProductModal();
      closeAuthModal();
      closeCheckout();
      closeConfirmation();
      document.getElementById('cart-overlay').classList.remove('active');
      document.getElementById('cart-drawer').classList.remove('active');
    }
  });
}

// ==========================================
// QR CODE INITIAL DISPLAY
// ==========================================
document.addEventListener('DOMContentLoaded', () => {
  const qrSection = document.getElementById('qr-section');
  if (qrSection) qrSection.style.display = 'block';
});

