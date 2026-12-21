const CART_KEY = 'uniworth_cart_a4';
const TOKEN_KEY = 'uniworth_token';
const USER_KEY = 'uniworth_user';

function getCart() {
  const saved = localStorage.getItem(CART_KEY);
  return saved ? JSON.parse(saved) : [];
}

function saveCart(cart) {
  localStorage.setItem(CART_KEY, JSON.stringify(cart));
  updateCartCount();
}

function updateCartCount() {
  const cart = getCart();
  const totalCount = cart.reduce((sum, item) => sum + item.qty, 0);
  const badges = document.querySelectorAll('.cart-count');
  badges.forEach((badge) => {
    badge.textContent = totalCount;
  });
}

function addToCart(product, qtyToAdd = 1, size = '') {
  const cart = getCart();
  const existing = cart.find((item) => item.id === product.id && item.size === size);

  if (existing) {
    existing.qty += qtyToAdd;
  } else {
    cart.push({
      id: product.id,
      name: product.name,
      price: product.price,
      image: product.image,
      size: size,
      qty: qtyToAdd
    });
  }

  saveCart(cart);
}

function animateAddToCart(button, label) {
  if (!button) return;

  const originalText = button.getAttribute('data-original-text') || button.textContent;
  button.setAttribute('data-original-text', originalText);
  button.classList.add('uw-added');
  button.textContent = label || 'Added ✓';

  setTimeout(() => {
    button.classList.remove('uw-added');
    button.textContent = button.getAttribute('data-original-text');
  }, 900);
}

function changeItemQty(id, size, delta) {
  const updated = getCart()
    .map((item) => {
      if (item.id === id && item.size === size) {
        return { ...item, qty: item.qty + delta };
      }
      return item;
    })
    .filter((item) => item.qty > 0);

  saveCart(updated);
  renderCartPage();
}

function removeItem(id, size) {
  const remaining = getCart().filter((item) => !(item.id === id && item.size === size));
  saveCart(remaining);
  renderCartPage();
}

function getToken() {
  return localStorage.getItem(TOKEN_KEY);
}

function getUser() {
  const saved = localStorage.getItem(USER_KEY);
  return saved ? JSON.parse(saved) : null;
}

function saveLogin(token, user) {
  localStorage.setItem(TOKEN_KEY, token);
  localStorage.setItem(USER_KEY, JSON.stringify(user));
}

function clearLogin() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
}

function logout() {
  clearLogin();
  window.location.href = '/';
}

function getRedirectTarget() {
  const target = new URLSearchParams(window.location.search).get('redirect');
  if (target && target.startsWith('/') && !target.startsWith('//')) {
    return target;
  }
  return '/';
}

function postJson(url, body, token) {
  const headers = { 'Content-Type': 'application/json' };
  if (token) {
    headers.Authorization = 'Bearer ' + token;
  }

  return fetch(url, {
    method: 'POST',
    headers: headers,
    body: JSON.stringify(body)
  }).then((res) => {
    return res
      .json()
      .catch(() => ({}))
      .then((data) => ({ status: res.status, data: data }));
  });
}

function initAuthLinks() {
  const user = getUser();

  document.querySelectorAll('.auth-link').forEach((link) => {
    if (user) {
      link.textContent = 'Logout (' + user.name + ')';
    }

    link.addEventListener('click', (event) => {
      if (getUser()) {
        event.preventDefault();
        logout();
      }
    });
  });
}

function initLoginForm() {
  const form = document.getElementById('login-form');
  if (!form) return;

  const emailInput = document.getElementById('login-email');
  const passwordInput = document.getElementById('login-password');
  const errorBox = document.getElementById('login-error');

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    errorBox.textContent = '';

    postJson('/api/auth/login', {
      email: emailInput.value.trim(),
      password: passwordInput.value
    })
      .then((result) => {
        if (result.status === 200) {
          saveLogin(result.data.token, result.data.user);
          window.location.href = getRedirectTarget();
        } else {
          errorBox.textContent = result.data.message || 'Login failed.';
        }
      })
      .catch(() => {
        errorBox.textContent = 'Could not reach the server. Please try again.';
      });
  });
}

function initRegisterForm() {
  const form = document.getElementById('register-form');
  if (!form) return;

  const nameInput = document.getElementById('register-name');
  const emailInput = document.getElementById('register-email');
  const passwordInput = document.getElementById('register-password');
  const errorBox = document.getElementById('register-error');

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    errorBox.textContent = '';

    postJson('/api/auth/register', {
      name: nameInput.value.trim(),
      email: emailInput.value.trim(),
      password: passwordInput.value
    })
      .then((result) => {
        if (result.status === 201) {
          saveLogin(result.data.token, result.data.user);
          window.location.href = getRedirectTarget();
        } else {
          errorBox.textContent = result.data.message || 'Could not create the account.';
        }
      })
      .catch(() => {
        errorBox.textContent = 'Could not reach the server. Please try again.';
      });
  });
}

const SIZE_OPTIONS = ['S', 'M', 'L', 'XL', 'XXL', 'XXXL'];

function loadProducts(query = '') {
  return fetch('/api/products' + query).then((res) => {
    if (!res.ok) {
      throw new Error('Failed to load products from the API');
    }
    return res.json();
  });
}

function buildProductCard(product) {
  const card = document.createElement('div');
  card.className = 'border p-4 flex flex-col justify-between';

  const link = document.createElement('a');
  link.href = `/product?id=${product.id}`;

  const img = document.createElement('img');
  img.src = product.image;
  img.alt = product.name;
  img.className = 'w-full h-60 object-cover mb-3';

  const title = document.createElement('h3');
  title.className = 'font-semibold';
  title.textContent = product.name;

  const price = document.createElement('p');
  price.className = 'text-gray-500 text-sm mb-2';
  price.textContent = `PKR ${product.price.toLocaleString()}`;

  const sizeSelect = document.createElement('select');
  sizeSelect.className = 'w-full border px-2 py-2 text-sm mb-2';
  SIZE_OPTIONS.forEach((sz) => {
    const opt = document.createElement('option');
    opt.value = sz;
    opt.textContent = 'Size: ' + sz;
    sizeSelect.appendChild(opt);
  });

  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'uw-add-btn mt-1 w-full bg-black text-white py-2 text-sm';
  btn.textContent = 'Add to Cart';
  btn.addEventListener('click', () => {
    addToCart(product, 1, sizeSelect.value);
    animateAddToCart(btn);
  });

  link.appendChild(img);
  card.appendChild(link);
  card.appendChild(title);
  card.appendChild(price);
  card.appendChild(sizeSelect);
  card.appendChild(btn);
  return card;
}

function renderHomeProducts() {
  const grid = document.getElementById('product-grid');
  if (!grid) return;

  loadProducts('?featured=true&limit=4')
    .then((data) => {
      const products = (data.products || []).slice(0, 4);
      grid.innerHTML = '';

      if (products.length === 0) {
        grid.innerHTML = '<p class="text-gray-400 text-sm">No featured products yet.</p>';
        return;
      }

      products.forEach((product) => {
        grid.appendChild(buildProductCard(product));
      });
    })
    .catch((err) => {
      console.error(err);
      grid.innerHTML = '<p class="text-red-600 text-sm">Could not load products.</p>';
    });
}

function renderProductsPage() {
  const grid = document.getElementById('products-grid');
  if (!grid) return;

  const pagination = document.getElementById('pagination');
  const titleEl = document.getElementById('products-title');
  const categorySelect = document.getElementById('category-filter');
  const params = new URLSearchParams(window.location.search);
  const category = params.get('category') || '';
  const featured = params.get('featured') === 'true';
  const page = Number(params.get('page')) || 1;
  const limit = 8;

  if (categorySelect) {
    categorySelect.value = category;
    categorySelect.addEventListener('change', () => {
      const target = new URLSearchParams();
      if (categorySelect.value) target.set('category', categorySelect.value);
      window.location.href = '/products' + (target.toString() ? '?' + target.toString() : '');
    });
  }

  if (titleEl) {
    if (featured) {
      titleEl.textContent = 'Featured Products';
    } else if (category) {
      titleEl.textContent = category
        .split('-')
        .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
        .join(' ');
    } else {
      titleEl.textContent = 'All Products';
    }
  }

  const query = new URLSearchParams();
  if (category) query.set('category', category);
  if (featured) query.set('featured', 'true');
  query.set('page', String(page));
  query.set('limit', String(limit));

  grid.innerHTML = '<p class="text-gray-400 text-sm">Loading products...</p>';

  loadProducts('?' + query.toString())
    .then((data) => {
      const products = data.products || [];
      grid.innerHTML = '';

      if (products.length === 0) {
        grid.innerHTML = '<p class="text-gray-400 text-sm">No products found.</p>';
      } else {
        products.forEach((product) => {
          grid.appendChild(buildProductCard(product));
        });
      }

      renderPagination(pagination, data.page || 1, data.pages || 1, category, featured);
    })
    .catch((err) => {
      console.error(err);
      grid.innerHTML = '<p class="text-red-600 text-sm">Could not load products.</p>';
    });
}

function renderPagination(container, currentPage, totalPages, category, featured) {
  if (!container) return;
  container.innerHTML = '';

  if (totalPages <= 1) return;

  function linkFor(pageNum) {
    const target = new URLSearchParams();
    if (category) target.set('category', category);
    if (featured) target.set('featured', 'true');
    target.set('page', String(pageNum));
    return '/products?' + target.toString();
  }

  for (let i = 1; i <= totalPages; i += 1) {
    const btn = document.createElement('a');
    btn.href = linkFor(i);
    btn.textContent = String(i);
    btn.className =
      i === currentPage
        ? 'px-3 py-1 border bg-black text-white text-sm'
        : 'px-3 py-1 border text-sm hover:bg-gray-100';
    container.appendChild(btn);
  }
}

function initProductPage() {
  const detailContainer = document.getElementById('product-detail');
  if (!detailContainer) return;

  const productId = new URLSearchParams(window.location.search).get('id') || 1;

  fetch('/api/products/' + productId)
    .then((res) => {
      if (!res.ok) {
        throw new Error('Product not found');
      }
      return res.json();
    })
    .then((product) => {
      setupProductPage(product);
    })
    .catch((err) => {
      console.error(err);
      detailContainer.innerHTML = '<p class="text-red-600 text-sm">Product not found.</p>';
    });
}

function setupProductPage(product) {
  let qty = 1;
  let selectedSize = '';

  const imgEl = document.getElementById('detail-img');
  const nameEl = document.getElementById('detail-name');
  const skuEl = document.getElementById('detail-sku');
  const descEl = document.getElementById('detail-desc');
  const priceEl = document.getElementById('detail-price');
  const qtyEl = document.getElementById('detail-qty');
  const minusBtn = document.getElementById('qty-minus');
  const plusBtn = document.getElementById('qty-plus');
  const addBtn = document.getElementById('detail-add-btn');
  const sizeOptions = document.querySelectorAll('.size-option');
  const sizeError = document.getElementById('size-error');

  document.title = product.name + ' - Uniworth';
  imgEl.src = product.image;
  imgEl.alt = product.name;
  nameEl.textContent = product.name;
  skuEl.textContent = 'SKU: ' + product.sku;
  descEl.textContent = product.description;

  function refreshPrice() {
    qtyEl.textContent = qty;
    priceEl.textContent = `PKR ${(product.price * qty).toLocaleString()}`;
    addBtn.textContent = `ADD TO CART - PKR ${(product.price * qty).toLocaleString()}`;
  }

  refreshPrice();

  sizeOptions.forEach((option) => {
    option.addEventListener('click', () => {
      selectedSize = option.getAttribute('data-size');

      sizeOptions.forEach((opt) => {
        opt.classList.remove('bg-black', 'text-white', 'border-black');
      });
      option.classList.add('bg-black', 'text-white', 'border-black');

      if (sizeError) {
        sizeError.classList.add('hidden');
      }
    });
  });

  minusBtn.addEventListener('click', () => {
    if (qty > 1) {
      qty -= 1;
      refreshPrice();
    }
  });

  plusBtn.addEventListener('click', () => {
    qty += 1;
    refreshPrice();
  });

  addBtn.addEventListener('click', () => {
    if (!selectedSize) {
      if (sizeError) {
        sizeError.classList.remove('hidden');
      }
      return;
    }

    addToCart(product, qty, selectedSize);
    animateAddToCart(addBtn, `ADDED ✓ - PKR ${(product.price * qty).toLocaleString()}`);
  });
}

function renderCartPage() {
  const container = document.getElementById('cart-items');
  const totalEl = document.getElementById('cart-total');
  if (!container || !totalEl) return;

  const cart = getCart();
  container.innerHTML = '';

  if (cart.length === 0) {
    container.innerHTML = '<p class="text-gray-500 text-sm">Your cart is currently empty.</p>';
    totalEl.textContent = 'PKR 0';
    return;
  }

  const rowElements = cart.map((item) => {
    const row = document.createElement('div');
    row.className = 'flex flex-col sm:flex-row sm:items-center justify-between border p-4 gap-4';

    const left = document.createElement('div');
    left.className = 'flex items-center gap-4';

    const img = document.createElement('img');
    img.src = item.image;
    img.alt = item.name;
    img.className = 'w-16 h-16 object-cover';

    const info = document.createElement('div');
    const title = document.createElement('p');
    title.className = 'font-semibold';
    title.textContent = item.name;

    const sizeLine = document.createElement('p');
    sizeLine.className = 'text-sm text-gray-500';
    sizeLine.textContent = 'Size: ' + (item.size || 'N/A');

    const unitPrice = document.createElement('p');
    unitPrice.className = 'text-sm text-gray-500';
    unitPrice.textContent = `PKR ${item.price.toLocaleString()} each`;

    info.appendChild(title);
    info.appendChild(sizeLine);
    info.appendChild(unitPrice);
    left.appendChild(img);
    left.appendChild(info);

    const controls = document.createElement('div');
    controls.className = 'flex items-center gap-3';

    const decBtn = document.createElement('button');
    decBtn.type = 'button';
    decBtn.className = 'border px-3 py-1 text-sm';
    decBtn.textContent = '-';
    decBtn.addEventListener('click', () => changeItemQty(item.id, item.size, -1));

    const qtySpan = document.createElement('span');
    qtySpan.className = 'text-sm font-medium';
    qtySpan.textContent = item.qty;

    const incBtn = document.createElement('button');
    incBtn.type = 'button';
    incBtn.className = 'border px-3 py-1 text-sm';
    incBtn.textContent = '+';
    incBtn.addEventListener('click', () => changeItemQty(item.id, item.size, 1));

    const lineSubtotal = document.createElement('span');
    lineSubtotal.className = 'text-sm font-semibold ml-2';
    lineSubtotal.textContent = `PKR ${(item.price * item.qty).toLocaleString()}`;

    const removeBtn = document.createElement('button');
    removeBtn.type = 'button';
    removeBtn.className = 'text-xs text-red-600 underline ml-2';
    removeBtn.textContent = 'Remove';
    removeBtn.addEventListener('click', () => removeItem(item.id, item.size));

    controls.appendChild(decBtn);
    controls.appendChild(qtySpan);
    controls.appendChild(incBtn);
    controls.appendChild(lineSubtotal);
    controls.appendChild(removeBtn);

    row.appendChild(left);
    row.appendChild(controls);
    return row;
  });

  rowElements.forEach((row) => container.appendChild(row));

  const grandTotal = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
  totalEl.textContent = `PKR ${grandTotal.toLocaleString()}`;
}

function initCheckoutForm() {
  const form = document.getElementById('checkout-form');
  if (!form) return;

  const nameInput = document.getElementById('checkout-name');
  const emailInput = document.getElementById('checkout-email');
  const phoneInput = document.getElementById('checkout-phone');
  const addressInput = document.getElementById('checkout-address');
  const errorBox = document.getElementById('checkout-error');
  const successBox = document.getElementById('checkout-success');

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  const phoneRegex = /^(?:\+92|0)?3\d{9}$/;

  const user = getUser();
  if (user) {
    nameInput.value = user.name;
    emailInput.value = user.email;
  }

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    errorBox.textContent = '';
    successBox.textContent = '';

    const nameVal = nameInput.value.trim();
    const emailVal = emailInput.value.trim();
    const phoneVal = phoneInput.value.trim().replace(/[\s-]/g, '');
    const addressVal = addressInput.value.trim();

    const cart = getCart();

    if (cart.length === 0) {
      errorBox.textContent = 'Add at least one item to your cart before placing an order.';
      return;
    }

    if (!getToken()) {
      window.location.href = '/login?redirect=/cart';
      return;
    }

    if (nameVal.length < 2) {
      errorBox.textContent = 'Please enter your full name.';
      return;
    }

    if (!emailRegex.test(emailVal)) {
      errorBox.textContent = 'Please enter a valid email address (e.g., name@example.com).';
      return;
    }

    if (!phoneRegex.test(phoneVal)) {
      errorBox.textContent = 'Please enter a valid mobile number (e.g., 03001234567 or +923001234567).';
      return;
    }

    if (addressVal.length < 6) {
      errorBox.textContent = 'Please enter a complete delivery address.';
      return;
    }

    const orderData = {
      items: cart.map((item) => ({ id: item.id, qty: item.qty, size: item.size })),
      customer: {
        name: nameVal,
        email: emailVal,
        phone: phoneVal,
        address: addressVal
      }
    };

    postJson('/api/orders', orderData, getToken())
      .then((result) => {
        if (result.status === 201) {
          successBox.textContent = 'Order placed successfully! Thank you for shopping with Uniworth.';
          saveCart([]);
          renderCartPage();
          form.reset();
        } else if (result.status === 401) {
          clearLogin();
          window.location.href = '/login?redirect=/cart';
        } else {
          errorBox.textContent = result.data.message || 'Could not place the order.';
        }
      })
      .catch(() => {
        errorBox.textContent = 'Could not reach the server. Please try again.';
      });
  });
}

document.addEventListener('DOMContentLoaded', () => {
  updateCartCount();
  initAuthLinks();
  renderHomeProducts();
  renderProductsPage();
  initProductPage();
  renderCartPage();
  initCheckoutForm();
  initLoginForm();
  initRegisterForm();
});
