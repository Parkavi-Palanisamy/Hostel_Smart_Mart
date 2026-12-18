const state = {
  products: [],
  cart: {},
  activeCategory: "All",
  searchQuery: "",
};

const productGrid = document.getElementById("productGrid");
const ordersList = document.getElementById("ordersList");
const searchInput = document.getElementById("searchInput");
const cartCount = document.getElementById("cartCount");
const cartItemsEl = document.getElementById("cartItems");
const cartTotalEl = document.getElementById("cartTotal");
const cartDrawer = document.getElementById("cartDrawer");
const drawerBackdrop = document.getElementById("drawerBackdrop");
const checkoutForm = document.getElementById("checkoutForm");
const checkoutMsg = document.getElementById("checkoutMsg");

function openCart() {
  cartDrawer.classList.add("open");
  drawerBackdrop.classList.add("open");
}

function closeCart() {
  cartDrawer.classList.remove("open");
  drawerBackdrop.classList.remove("open");
}

document.getElementById("openCartBtn").addEventListener("click", openCart);
document.getElementById("closeCartBtn").addEventListener("click", closeCart);
drawerBackdrop.addEventListener("click", closeCart);
document.getElementById("shopNowBtn").addEventListener("click", () => {
  document.getElementById("catalogSection").scrollIntoView({ behavior: "smooth" });
});

async function fetchProducts() {
  const params = new URLSearchParams();
  if (state.activeCategory !== "All") {
    params.set("category", state.activeCategory);
  }
  if (state.searchQuery.trim()) {
    params.set("q", state.searchQuery.trim());
  }
  const res = await fetch(`/api/products?${params.toString()}`);
  state.products = await res.json();
  renderProducts();
}

async function fetchOrders() {
  const res = await fetch("/api/orders");
  const orders = await res.json();
  if (!orders.length) {
    ordersList.innerHTML = `<p style="color:#4c646d;">No orders placed yet. Be the first to order!</p>`;
    return;
  }
  ordersList.innerHTML = orders
    .map((o) => {
      const summary = o.items.map((i) => `${i.quantity}x ${i.product_name}`).join(", ");
      return `
        <div class="order-row">
          <div>
            <strong>#${o.id} — ${o.student_name} (Room ${o.room_number})</strong>
            <div style="font-size:0.82rem;color:#4c646d;">${summary}</div>
          </div>
          <div style="display:flex;align-items:center;gap:12px;">
            <strong>₹${o.total_amount.toFixed(2)}</strong>
            <span class="order-status">${o.status}</span>
          </div>
        </div>
      `;
    })
    .join("");
}

function renderProducts() {
  if (!state.products.length) {
    productGrid.innerHTML = `<p style="color:#4c646d;">No matching items found.</p>`;
    return;
  }
  productGrid.innerHTML = state.products
    .map(
      (p) => `
      <article class="product-card">
        <div>
          <div class="product-top">
            <div class="product-emoji">${p.emoji}</div>
            <span class="stock-pill">${p.stock > 0 ? `${p.stock} left` : "Out of stock"}</span>
          </div>
          <h3 class="product-name" style="margin-top:10px;">${p.name}</h3>
          <div class="product-meta">${p.category} · ${p.unit}</div>
          <p class="product-desc" style="margin-top:6px;">${p.description}</p>
        </div>
        <div class="product-footer">
          <span class="price">₹${p.price.toFixed(2)}</span>
          <button
            class="add-btn"
            type="button"
            onclick="addToCart(${p.id})"
            ${p.stock === 0 ? "disabled" : ""}
          >
            ${p.stock === 0 ? "Sold Out" : "Add +"}
          </button>
        </div>
      </article>
    `
    )
    .join("");
}

function addToCart(productId) {
  const product = state.products.find((p) => p.id === productId);
  if (!product) return;
  const current = state.cart[productId]?.quantity || 0;
  if (current >= product.stock) return;
  state.cart[productId] = { product, quantity: current + 1 };
  renderCart();
}

function changeQty(productId, delta) {
  const entry = state.cart[productId];
  if (!entry) return;
  const next = entry.quantity + delta;
  if (next <= 0) {
    delete state.cart[productId];
  } else if (next <= entry.product.stock) {
    entry.quantity = next;
  }
  renderCart();
}

function renderCart() {
  const entries = Object.values(state.cart);
  const totalCount = entries.reduce((sum, e) => sum + e.quantity, 0);
  const totalPrice = entries.reduce((sum, e) => sum + e.quantity * e.product.price, 0);
  cartCount.textContent = totalCount;
  cartTotalEl.textContent = `₹${totalPrice.toFixed(2)}`;

  if (!entries.length) {
    cartItemsEl.innerHTML = `<p style="color:#4c646d;font-size:0.9rem;">Your cart is empty.</p>`;
    return;
  }

  cartItemsEl.innerHTML = entries
    .map(
      ({ product, quantity }) => `
      <div class="cart-item">
        <div>
          <strong style="font-size:0.9rem;">${product.name}</strong>
          <div style="font-size:0.78rem;color:#4c646d;">₹${product.price.toFixed(2)} each</div>
        </div>
        <div class="qty-controls">
          <button class="qty-btn" type="button" onclick="changeQty(${product.id}, -1)">-</button>
          <span style="font-weight:700;min-width:18px;text-align:center;">${quantity}</span>
          <button class="qty-btn" type="button" onclick="changeQty(${product.id}, 1)">+</button>
        </div>
      </div>
    `
    )
    .join("");
}

document.querySelectorAll(".feature-circle").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".feature-circle").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    state.activeCategory = btn.dataset.category;
    fetchProducts();
  });
});

searchInput.addEventListener("input", (e) => {
  state.searchQuery = e.target.value;
  fetchProducts();
});

checkoutForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  const entries = Object.values(state.cart);
  if (!entries.length) {
    checkoutMsg.textContent = "Add at least one item before checking out.";
    return;
  }

  const payload = {
    student_name: document.getElementById("studentName").value,
    room_number: document.getElementById("roomNumber").value,
    items: entries.map(({ product, quantity }) => ({
      product_id: product.id,
      quantity,
    })),
  };

  try {
    const res = await fetch("/api/orders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (!res.ok) {
      checkoutMsg.textContent = data.detail || "Order failed.";
      return;
    }
    state.cart = {};
    renderCart();
    checkoutForm.reset();
    checkoutMsg.textContent = `Order #${data.id} confirmed! Ready for pickup.`;
    await fetchProducts();
    await fetchOrders();
  } catch {
    checkoutMsg.textContent = "Network error. Please try again.";
  }
});

// Expose handlers for inline buttons
window.addToCart = addToCart;
window.changeQty = changeQty;

// Initial load
renderCart();
fetchProducts();
fetchOrders();