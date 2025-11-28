// Product Data
const products = [
  {
    id: 1,
    name: 'Premium Espresso Blend',
    category: 'Espresso',
    price: 24.99,
    image: 'images/coffee_espresso_1764311622860.png',
    description: 'Rich and bold espresso blend with notes of dark chocolate and caramel. Perfect for your morning boost.',
    roast: 'Dark',
    origin: 'Brazil, Ethiopia',
    rating: 4.8,
    reviews: 124,
    badge: 'Bestseller'
  },
  {
    id: 2,
    name: 'Single Origin Arabica',
    category: 'Single Origin',
    price: 29.99,
    image: 'images/coffee_arabica_1764311636785.png',
    description: 'Smooth and aromatic single origin arabica with floral notes and bright acidity.',
    roast: 'Medium',
    origin: 'Colombia',
    rating: 4.9,
    reviews: 98,
    badge: 'New'
  },
  {
    id: 3,
    name: 'Colombian Supreme',
    category: 'Premium',
    price: 32.99,
    image: 'images/coffee_colombian_1764311651735.png',
    description: 'Exceptional Colombian coffee with balanced sweetness and nutty undertones.',
    roast: 'Medium',
    origin: 'Colombia',
    rating: 4.7,
    reviews: 156,
    badge: 'Premium'
  },
  {
    id: 4,
    name: 'Swiss Water Decaf',
    category: 'Decaf',
    price: 26.99,
    image: 'images/coffee_decaf_1764311667348.png',
    description: 'Chemical-free decaffeinated coffee that retains all the flavor without the caffeine.',
    roast: 'Medium',
    origin: 'Peru',
    rating: 4.6,
    reviews: 89,
    badge: ''
  },
  {
    id: 5,
    name: 'French Roast Dark',
    category: 'Dark Roast',
    price: 27.99,
    image: 'images/coffee_french_roast_1764311680954.png',
    description: 'Intense and smoky French roast with a full body and strong character.',
    roast: 'Dark',
    origin: 'Guatemala',
    rating: 4.8,
    reviews: 145,
    badge: ''
  },
  {
    id: 6,
    name: 'Italian Roast Classic',
    category: 'Italian',
    price: 28.99,
    image: 'images/coffee_italian_1764311695516.png',
    description: 'Traditional Italian roast with a rich, bold flavor and hints of spice.',
    roast: 'Dark',
    origin: 'Italy Blend',
    rating: 4.9,
    reviews: 201,
    badge: 'Popular'
  }
];

// Shopping Cart Manager
class ShoppingCart {
  constructor() {
    this.items = this.loadCart();
    this.updateCartUI();
  }

  loadCart() {
    const savedCart = localStorage.getItem('coffeeCart');
    return savedCart ? JSON.parse(savedCart) : [];
  }

  saveCart() {
    localStorage.setItem('coffeeCart', JSON.stringify(this.items));
  }

  addItem(productId, quantity = 1) {
    const product = products.find(p => p.id === productId);
    if (!product) return;

    const existingItem = this.items.find(item => item.id === productId);
    
    if (existingItem) {
      existingItem.quantity += quantity;
    } else {
      this.items.push({
        ...product,
        quantity: quantity
      });
    }

    this.saveCart();
    this.updateCartUI();
    this.showSuccessMessage(`${product.name} added to cart!`);
  }

  removeItem(productId) {
    this.items = this.items.filter(item => item.id !== productId);
    this.saveCart();
    this.updateCartUI();
    this.renderCartPage();
  }

  updateQuantity(productId, quantity) {
    const item = this.items.find(item => item.id === productId);
    if (item) {
      item.quantity = Math.max(1, quantity);
      this.saveCart();
      this.updateCartUI();
      this.renderCartPage();
    }
  }

  getTotal() {
    return this.items.reduce((total, item) => total + (item.price * item.quantity), 0);
  }

  getItemCount() {
    return this.items.reduce((total, item) => total + item.quantity, 0);
  }

  updateCartUI() {
    const cartCount = document.querySelector('.cart-count');
    if (cartCount) {
      const count = this.getItemCount();
      cartCount.textContent = count;
      cartCount.style.display = count > 0 ? 'flex' : 'none';
    }
  }

  showSuccessMessage(message) {
    const existingMessage = document.querySelector('.success-message');
    if (existingMessage) {
      existingMessage.remove();
    }

    const messageEl = document.createElement('div');
    messageEl.className = 'success-message';
    messageEl.textContent = message;
    document.body.appendChild(messageEl);

    setTimeout(() => {
      messageEl.remove();
    }, 3000);
  }

  clearCart() {
    this.items = [];
    this.saveCart();
    this.updateCartUI();
  }

  renderCartPage() {
    const cartItemsContainer = document.querySelector('.cart-items');
    const emptyCartEl = document.querySelector('.empty-cart');
    const cartContentEl = document.querySelector('.cart-content');

    if (!cartItemsContainer) return;

    if (this.items.length === 0) {
      if (emptyCartEl) emptyCartEl.style.display = 'block';
      if (cartContentEl) cartContentEl.style.display = 'none';
      return;
    }

    if (emptyCartEl) emptyCartEl.style.display = 'none';
    if (cartContentEl) cartContentEl.style.display = 'grid';

    cartItemsContainer.innerHTML = this.items.map(item => `
      <div class="cart-item" data-id="${item.id}">
        <div class="cart-item-image">
          <img src="${item.image}" alt="${item.name}">
        </div>
        <div class="cart-item-details">
          <h3>${item.name}</h3>
          <p class="cart-item-price">$${item.price.toFixed(2)}</p>
          <div class="cart-item-controls">
            <div class="quantity-control">
              <button class="quantity-btn decrease-btn" data-id="${item.id}">-</button>
              <span class="quantity-value">${item.quantity}</span>
              <button class="quantity-btn increase-btn" data-id="${item.id}">+</button>
            </div>
            <button class="remove-btn" data-id="${item.id}">Remove</button>
          </div>
        </div>
        <div class="cart-item-total">
          <strong>$${(item.price * item.quantity).toFixed(2)}</strong>
        </div>
      </div>
    `).join('');

    // Update summary
    this.updateCartSummary();

    // Add event listeners
    this.attachCartEventListeners();
  }

  updateCartSummary() {
    const subtotal = this.getTotal();
    const shipping = subtotal > 50 ? 0 : 5.99;
    const tax = subtotal * 0.08;
    const total = subtotal + shipping + tax;

    const summaryHTML = `
      <div class="summary-row">
        <span>Subtotal:</span>
        <span class="amount">$${subtotal.toFixed(2)}</span>
      </div>
      <div class="summary-row">
        <span>Shipping:</span>
        <span class="amount">${shipping === 0 ? 'FREE' : '$' + shipping.toFixed(2)}</span>
      </div>
      <div class="summary-row">
        <span>Tax (8%):</span>
        <span class="amount">$${tax.toFixed(2)}</span>
      </div>
      <div class="summary-row total">
        <span>Total:</span>
        <span class="amount">$${total.toFixed(2)}</span>
      </div>
    `;

    const summaryRows = document.querySelector('.cart-summary .summary-row');
    if (summaryRows && summaryRows.parentElement) {
      const existingRows = summaryRows.parentElement.querySelectorAll('.summary-row');
      existingRows.forEach(row => row.remove());
      
      const checkoutBtn = summaryRows.parentElement.querySelector('.checkout-btn');
      if (checkoutBtn) {
        checkoutBtn.insertAdjacentHTML('beforebegin', summaryHTML);
      }
    }
  }

  attachCartEventListeners() {
    document.querySelectorAll('.increase-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const id = parseInt(e.target.dataset.id);
        const item = this.items.find(item => item.id === id);
        if (item) {
          this.updateQuantity(id, item.quantity + 1);
        }
      });
    });

    document.querySelectorAll('.decrease-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const id = parseInt(e.target.dataset.id);
        const item = this.items.find(item => item.id === id);
        if (item && item.quantity > 1) {
          this.updateQuantity(id, item.quantity - 1);
        }
      });
    });

    document.querySelectorAll('.remove-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const id = parseInt(e.target.dataset.id);
        this.removeItem(id);
      });
    });
  }
}

// Initialize cart
const cart = new ShoppingCart();

// Render products on home page
function renderProducts(productsToRender = products) {
  const productsGrid = document.querySelector('.products-grid');
  if (!productsGrid) return;

  productsGrid.innerHTML = productsToRender.map(product => `
    <div class="product-card" data-id="${product.id}">
      <div class="product-image">
        <img src="${product.image}" alt="${product.name}">
        ${product.badge ? `<span class="product-badge">${product.badge}</span>` : ''}
      </div>
      <div class="product-info">
        <div class="product-category">${product.category}</div>
        <h3 class="product-title">${product.name}</h3>
        <p class="product-description">${product.description}</p>
        <div class="product-footer">
          <span class="product-price">$${product.price.toFixed(2)}</span>
          <button class="btn btn-primary btn-small add-to-cart-btn" data-id="${product.id}">
            Add to Cart
          </button>
        </div>
      </div>
    </div>
  `).join('');

  // Add click handlers for product cards
  document.querySelectorAll('.product-card').forEach(card => {
    card.addEventListener('click', (e) => {
      if (!e.target.classList.contains('add-to-cart-btn')) {
        const id = parseInt(card.dataset.id);
        window.location.href = `product.html?id=${id}`;
      }
    });
  });

  // Add to cart buttons
  document.querySelectorAll('.add-to-cart-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const id = parseInt(e.target.dataset.id);
      cart.addItem(id);
    });
  });
}

// Product detail page
function renderProductDetail() {
  const urlParams = new URLSearchParams(window.location.search);
  const productId = parseInt(urlParams.get('id'));
  const product = products.find(p => p.id === productId);

  if (!product) {
    window.location.href = 'index.html';
    return;
  }

  document.title = `${product.name} - Coffee Shop`;

  const contentEl = document.querySelector('.product-detail-content');
  if (!contentEl) return;

  contentEl.innerHTML = `
    <div class="product-gallery">
      <div class="main-image">
        <img src="${product.image}" alt="${product.name}">
      </div>
    </div>
    <div class="product-detail-info">
      <div class="product-category">${product.category}</div>
      <h1>${product.name}</h1>
      <div class="product-rating">
        <div class="stars">★★★★★</div>
        <span class="rating-count">${product.rating} (${product.reviews} reviews)</span>
      </div>
      <div class="product-detail-price">$${product.price.toFixed(2)}</div>
      <p class="product-detail-description">${product.description}</p>
      
      <div class="product-meta">
        <div class="meta-item">
          <span class="meta-label">Roast Level:</span>
          <span class="meta-value">${product.roast}</span>
        </div>
        <div class="meta-item">
          <span class="meta-label">Origin:</span>
          <span class="meta-value">${product.origin}</span>
        </div>
        <div class="meta-item">
          <span class="meta-label">Weight:</span>
          <span class="meta-value">12 oz (340g)</span>
        </div>
      </div>

      <div class="product-actions">
        <button class="btn btn-primary" id="add-to-cart-detail">Add to Cart</button>
        <button class="btn btn-secondary" onclick="window.location.href='index.html'">Continue Shopping</button>
      </div>
    </div>
  `;

  document.getElementById('add-to-cart-detail').addEventListener('click', () => {
    cart.addItem(productId);
  });
}

// Checkout page
function renderCheckout() {
  const orderSummaryEl = document.querySelector('.order-summary');
  if (!orderSummaryEl || cart.items.length === 0) {
    window.location.href = 'cart.html';
    return;
  }

  const orderItemsHTML = cart.items.map(item => `
    <div class="order-item">
      <div class="item-info">
        <div class="item-name">${item.name}</div>
        <div class="item-quantity">Qty: ${item.quantity}</div>
      </div>
      <div class="item-price">$${(item.price * item.quantity).toFixed(2)}</div>
    </div>
  `).join('');

  const subtotal = cart.getTotal();
  const shipping = subtotal > 50 ? 0 : 5.99;
  const tax = subtotal * 0.08;
  const total = subtotal + shipping + tax;

  const summaryHTML = `
    <h3>Order Summary</h3>
    ${orderItemsHTML}
    <div class="summary-row">
      <span>Subtotal:</span>
      <span class="amount">$${subtotal.toFixed(2)}</span>
    </div>
    <div class="summary-row">
      <span>Shipping:</span>
      <span class="amount">${shipping === 0 ? 'FREE' : '$' + shipping.toFixed(2)}</span>
    </div>
    <div class="summary-row">
      <span>Tax (8%):</span>
      <span class="amount">$${tax.toFixed(2)}</span>
    </div>
    <div class="summary-row total">
      <span>Total:</span>
      <span class="amount">$${total.toFixed(2)}</span>
    </div>
    <button class="btn btn-primary place-order-btn" id="place-order">Place Order</button>
  `;

  orderSummaryEl.innerHTML = summaryHTML;

  // Payment method selection
  document.querySelectorAll('.payment-method').forEach(method => {
    method.addEventListener('click', (e) => {
      document.querySelectorAll('.payment-method').forEach(m => m.classList.remove('selected'));
      e.currentTarget.classList.add('selected');
    });
  });

  // Form submission
  document.getElementById('place-order').addEventListener('click', (e) => {
    e.preventDefault();
    
    const form = document.getElementById('checkout-form');
    if (form.checkValidity()) {
      cart.showSuccessMessage('Order placed successfully! Thank you for your purchase.');
      setTimeout(() => {
        cart.clearCart();
        window.location.href = 'index.html';
      }, 2000);
    } else {
      form.reportValidity();
    }
  });
}

// Smooth scroll for anchor links
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', function (e) {
    e.preventDefault();
    const target = document.querySelector(this.getAttribute('href'));
    if (target) {
      target.scrollIntoView({
        behavior: 'smooth',
        block: 'start'
      });
    }
  });
});

// Newsletter form
const newsletterForm = document.querySelector('.newsletter-form');
if (newsletterForm) {
  newsletterForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const email = newsletterForm.querySelector('input').value;
    cart.showSuccessMessage('Thank you for subscribing!');
    newsletterForm.reset();
  });
}

// Initialize page-specific content
document.addEventListener('DOMContentLoaded', () => {
  const currentPage = window.location.pathname.split('/').pop();
  
  if (currentPage === '' || currentPage === 'index.html') {
    renderProducts();
  } else if (currentPage === 'product.html') {
    renderProductDetail();
  } else if (currentPage === 'cart.html') {
    cart.renderCartPage();
  } else if (currentPage === 'checkout.html') {
    renderCheckout();
  }

  // Update active nav link
  document.querySelectorAll('.nav-link').forEach(link => {
    if (link.getAttribute('href') === currentPage || 
        (currentPage === '' && link.getAttribute('href') === 'index.html')) {
      link.classList.add('active');
    }
  });
});
