const CART_KEY = 'uniworth_cart_a3';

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

function addToCart(product, qtyToAdd = 1) {
  const cart = getCart();
  const existing = cart.find((item) => item.id === product.id);

  if (existing) {
    existing.qty += qtyToAdd;
  } else {
    cart.push({
      id: product.id,
      name: product.name,
      price: product.price,
      image: product.image,
      qty: qtyToAdd
    });
  }

  saveCart(cart);
}

function changeItemQty(id, delta) {
  const updated = getCart()
    .map((item) => {
      if (item.id === id) {
        return { ...item, qty: item.qty + delta };
      }
      return item;
    })
    .filter((item) => item.qty > 0);

  saveCart(updated);
  renderCartPage();
}

function removeItem(id) {
  const remaining = getCart().filter((item) => item.id !== id);
  saveCart(remaining);
  renderCartPage();
}

function loadProducts() {
  return fetch('products.json').then((res) => {
    if (!res.ok) {
      throw new Error('Failed to load products.json');
    }
    return res.json();
  });
}

function renderHomeProducts() {
  const grid = document.getElementById('product-grid');
  if (!grid) return;

  loadProducts()
    .then((products) => {
      grid.innerHTML = '';

      products.forEach((product) => {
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
        price.className = 'text-gray-500 text-sm';
        price.textContent = `PKR ${product.price.toLocaleString()}`;

        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'mt-3 w-full bg-black text-white py-2 text-sm';
        btn.textContent = 'Add to Cart';
        btn.addEventListener('click', () => {
          addToCart(product, 1);
        });

        link.appendChild(img);
        card.appendChild(link);
        card.appendChild(title);
        card.appendChild(price);
        card.appendChild(btn);
        grid.appendChild(card);
      });
    })
    .catch((err) => {
      console.error(err);
      grid.innerHTML = '<p class="text-red-600 text-sm">Could not load products.</p>';
    });
}

function initProductPage() {
  const detailContainer = document.getElementById('product-detail');
  if (!detailContainer) return;

  const product = {
    id: Number(detailContainer.dataset.id),
    name: detailContainer.dataset.name,
    price: Number(detailContainer.dataset.price),
    image: detailContainer.dataset.image
  };

  let qty = 1;

  const priceEl = document.getElementById('detail-price');
  const qtyEl = document.getElementById('detail-qty');
  const minusBtn = document.getElementById('qty-minus');
  const plusBtn = document.getElementById('qty-plus');
  const addBtn = document.getElementById('detail-add-btn');

  function refreshPrice() {
    qtyEl.textContent = qty;
    priceEl.textContent = `PKR ${(product.price * qty).toLocaleString()}`;
    addBtn.textContent = `ADD TO CART - PKR ${(product.price * qty).toLocaleString()}`;
  }

  refreshPrice();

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
    addToCart(product, qty);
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

    const unitPrice = document.createElement('p');
    unitPrice.className = 'text-sm text-gray-500';
    unitPrice.textContent = `PKR ${item.price.toLocaleString()} each`;

    info.appendChild(title);
    info.appendChild(unitPrice);
    left.appendChild(img);
    left.appendChild(info);

    const controls = document.createElement('div');
    controls.className = 'flex items-center gap-3';

    const decBtn = document.createElement('button');
    decBtn.type = 'button';
    decBtn.className = 'border px-3 py-1 text-sm';
    decBtn.textContent = '-';
    decBtn.addEventListener('click', () => changeItemQty(item.id, -1));

    const qtySpan = document.createElement('span');
    qtySpan.className = 'text-sm font-medium';
    qtySpan.textContent = item.qty;

    const incBtn = document.createElement('button');
    incBtn.type = 'button';
    incBtn.className = 'border px-3 py-1 text-sm';
    incBtn.textContent = '+';
    incBtn.addEventListener('click', () => changeItemQty(item.id, 1));

    const lineSubtotal = document.createElement('span');
    lineSubtotal.className = 'text-sm font-semibold ml-2';
    lineSubtotal.textContent = `PKR ${(item.price * item.qty).toLocaleString()}`;

    const removeBtn = document.createElement('button');
    removeBtn.type = 'button';
    removeBtn.className = 'text-xs text-red-600 underline ml-2';
    removeBtn.textContent = 'Remove';
    removeBtn.addEventListener('click', () => removeItem(item.id));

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

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    errorBox.textContent = '';
    successBox.textContent = '';

    const nameVal = nameInput.value.trim();
    const emailVal = emailInput.value.trim();
    const phoneVal = phoneInput.value.trim().replace(/[\s-]/g, '');
    const addressVal = addressInput.value.trim();

    if (getCart().length === 0) {
      errorBox.textContent = 'Add at least one item to your cart before placing an order.';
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

    successBox.textContent = 'Order placed successfully! Thank you for shopping with Uniworth.';
    saveCart([]);
    renderCartPage();
    form.reset();
  });
}

document.addEventListener('DOMContentLoaded', () => {
  updateCartCount();
  renderHomeProducts();
  initProductPage();
  renderCartPage();
  initCheckoutForm();
});
