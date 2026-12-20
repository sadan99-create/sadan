let products = [];

const grid = document.getElementById("product-grid");
const storeStatus = document.getElementById("store-status");
const cartDrawer = document.querySelector(".cart-drawer");
const overlay = document.querySelector(".overlay");
const cartItems = document.querySelector(".cart-items");
const cartCount = document.querySelector(".cart-count");
const cartTotal = document.querySelector(".cart-total");
let cart = [];
const favoriteIds = new Set();
let showingFavorites = false;

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, character => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[character]);
}

function safeImageUrl(value) {
  try {
    const url = new URL(value);
    return url.protocol === "https:" ? escapeHtml(url.href) : "";
  } catch {
    return "";
  }
}

function renderProducts(items) {
  grid.innerHTML = items.length ? items.map(product => {
    const image = safeImageUrl(product.image);
    return `
      <article class="product-card" data-category="${escapeHtml(product.category)}">
        <div class="product-image">
          <img ${image ? `src="${image}"` : ""} alt="${escapeHtml(product.name)}" loading="lazy">
          ${product.tag ? `<span class="tag">${escapeHtml(product.tag)}</span>` : ""}
          <button class="wishlist${favoriteIds.has(product.id) ? " active" : ""}" type="button" aria-label="${favoriteIds.has(product.id) ? "إزالة من المفضلة" : "إضافة إلى المفضلة"}">
            <svg viewBox="0 0 24 24"><path d="M20.5 5.5c-1.8-2-4.8-1.7-6.5.3L12 8l-2-2.2c-1.7-2-4.7-2.3-6.5-.3-2 2.2-1.5 5.6.7 7.7L12 20l7.8-6.8c2.2-2.1 2.7-5.5.7-7.7Z"/></svg>
          </button>
        </div>
        <div class="product-info">
          <h3 class="product-name">${escapeHtml(product.name)}</h3>
          <div class="product-meta">
            <span class="price">${Number(product.price).toLocaleString("ar-QA")} ر.ق</span>
            <div class="colors">${product.colors.filter(color => typeof color === "string" && /^#[0-9a-fA-F]{6}$/.test(color)).map(color => `<span class="color" style="background:${color}"></span>`).join("")}</div>
          </div>
        </div>
        <button class="quick-add" type="button" data-id="${escapeHtml(product.id)}">أضيفي للسلة</button>
      </article>
    `;
  }).join("") : `<p class="empty-products">لا توجد منتجات في هذا القسم بعد.</p>`;
}

function renderCart() {
  cartCount.textContent = cart.length;
  cartItems.innerHTML = cart.length ? cart.map((item, index) => `
    <div class="cart-item">
      <img src="${safeImageUrl(item.image)}" alt="${escapeHtml(item.name)}">
      <div><h4>${escapeHtml(item.name)}</h4><span>${Number(item.price).toLocaleString("ar-QA")} ر.ق</span></div>
      <button class="remove-item" type="button" data-index="${index}" aria-label="حذف">×</button>
    </div>
  `).join("") : `<p class="empty-cart">حقيبتك فارغة</p>`;
  cartTotal.textContent = `${cart.reduce((sum, item) => sum + item.price, 0)} ر.ق`;
}

function openCart() {
  cartDrawer.classList.add("open");
  cartDrawer.setAttribute("aria-hidden", "false");
  overlay.classList.add("active");
}

function closeCart() {
  cartDrawer.classList.remove("open");
  cartDrawer.setAttribute("aria-hidden", "true");
  overlay.classList.remove("active");
  const searchModal = document.querySelector(".search-modal");
  searchModal.classList.remove("open");
  searchModal.setAttribute("aria-hidden", "true");
  const checkoutModal = document.querySelector(".checkout-modal");
  checkoutModal.classList.remove("open");
  checkoutModal.setAttribute("aria-hidden", "true");
}

async function loadStoreProducts() {
  const config = window.SADAN_SUPABASE_CONFIG;
  if (!config?.url || !config.publishableKey || config.publishableKey.startsWith("REPLACE_")) {
    throw new Error("أكملي إعداد رابط ومفتاح Supabase في supabase-config.js.");
  }
  const response = await fetch(`${config.url}/functions/v1/store-products`, {
    headers: { Accept: "application/json", apikey: config.publishableKey }
  });
  if (!response.ok) throw new Error(`Products API returned ${response.status}`);
  const liveProducts = await response.json();
  if (!Array.isArray(liveProducts)) throw new Error("Products API returned an invalid response");
  products = liveProducts.map(product => ({
    ...product,
    id: String(product.id),
    price: Number(product.price),
    colors: Array.isArray(product.colors) ? product.colors : []
  }));
  storeStatus.textContent = "";
  renderProducts(products);
}

renderProducts(products);
loadStoreProducts().catch(error => {
  storeStatus.textContent = error.message || "تعذر تحميل المنتجات حاليًا.";
  console.error("Could not load live Sadan products:", error);
});

document.querySelectorAll(".filter").forEach(button => {
  button.addEventListener("click", () => {
    showingFavorites = false;
    document.querySelector(".filter.active")?.classList.remove("active");
    button.classList.add("active");
    const filter = button.dataset.filter;
    document.getElementById("products").querySelector("h2").textContent = filter === "all" ? "الأكثر مبيعاً" : button.textContent;
    renderProducts(filter === "all" ? products : products.filter(product => product.category === filter));
  });
});

document.querySelectorAll("[data-category-filter]").forEach(card => {
  card.addEventListener("click", () => {
    showingFavorites = false;
    const filter = card.dataset.categoryFilter;
    document.querySelector(".filter.active")?.classList.remove("active");
    const filterButton = document.querySelector(`.filter[data-filter="${filter}"]`);
    filterButton?.classList.add("active");
    document.getElementById("products").querySelector("h2").textContent = filterButton?.textContent || "الأكثر مبيعاً";
    renderProducts(products.filter(product => product.category === filter));
  });
});

const menuButton = document.querySelector(".menu-btn");
const mainNav = document.querySelector(".main-nav");
menuButton.addEventListener("click", () => {
  const isExpanded = menuButton.getAttribute("aria-expanded") === "true";
  menuButton.setAttribute("aria-expanded", String(!isExpanded));
  mainNav.classList.toggle("mobile-open", !isExpanded);
});
mainNav.addEventListener("click", event => {
  if (!event.target.closest("a")) return;
  menuButton.setAttribute("aria-expanded", "false");
  mainNav.classList.remove("mobile-open");
});

document.querySelector(".favorite-header").addEventListener("click", () => {
  showingFavorites = true;
  renderProducts(products.filter(product => favoriteIds.has(product.id)));
  document.getElementById("products").querySelector("h2").textContent = "مفضلتك";
  document.getElementById("abayas").scrollIntoView({ behavior: "smooth" });
});

document.getElementById("header-search").addEventListener("input", event => {
  showingFavorites = false;
  const query = event.target.value.trim();
  renderProducts(query ? products.filter(product => product.name.includes(query)) : products);
  if (query) document.getElementById("abayas").scrollIntoView({ behavior: "smooth" });
});

grid.addEventListener("click", event => {
  const wishlist = event.target.closest(".wishlist");
  if (wishlist) {
    const productId = wishlist.closest(".product-card").querySelector(".quick-add").dataset.id;
    if (favoriteIds.has(productId)) favoriteIds.delete(productId);
    else favoriteIds.add(productId);
    wishlist.classList.toggle("active", favoriteIds.has(productId));
    wishlist.setAttribute("aria-label", favoriteIds.has(productId) ? "إزالة من المفضلة" : "إضافة إلى المفضلة");
    if (showingFavorites && !favoriteIds.has(productId)) {
      renderProducts(products.filter(product => favoriteIds.has(product.id)));
    }
  }
  const addButton = event.target.closest(".quick-add");
  if (addButton) {
    const product = products.find(item => item.id === addButton.dataset.id);
    if (!product) return;
    cart.push(product);
    renderCart();
    openCart();
  }
});

cartItems.addEventListener("click", event => {
  const removeButton = event.target.closest(".remove-item");
  if (!removeButton) return;
  cart.splice(Number(removeButton.dataset.index), 1);
  renderCart();
});

document.querySelector("[data-open-cart]").addEventListener("click", openCart);
document.querySelector("[data-close-cart]").addEventListener("click", closeCart);
overlay.addEventListener("click", closeCart);

const searchModal = document.querySelector(".search-modal");
document.querySelector("[data-open-search]").addEventListener("click", () => {
  searchModal.classList.add("open");
  searchModal.setAttribute("aria-hidden", "false");
  overlay.classList.add("active");
  setTimeout(() => document.getElementById("search-input").focus(), 350);
});
document.querySelector(".search-close").addEventListener("click", closeCart);

document.getElementById("search-input").addEventListener("input", event => {
  showingFavorites = false;
  const query = event.target.value.trim();
  renderProducts(query ? products.filter(product => product.name.includes(query) || product.category.includes(query)) : products);
});

document.querySelector(".announcement button").addEventListener("click", event => {
  event.currentTarget.parentElement.remove();
});

document.querySelector(".newsletter-form").addEventListener("submit", event => {
  event.preventDefault();
  document.querySelector(".newsletter-status").textContent =
    "خدمة الاشتراك غير متاحة حاليًا؛ لم يتم تسجيل البريد الإلكتروني.";
});

document.querySelector(".checkout-btn").addEventListener("click", () => {
  if (!cart.length) {
    openCart();
    return;
  }
  const checkoutModal = document.querySelector(".checkout-modal");
  checkoutModal.classList.add("open");
  checkoutModal.setAttribute("aria-hidden", "false");
  overlay.classList.add("active");
  cartDrawer.classList.remove("open");
  cartDrawer.setAttribute("aria-hidden", "true");
});

const checkoutModal = document.querySelector(".checkout-modal");
document.querySelector(".checkout-close").addEventListener("click", () => {
  checkoutModal.classList.remove("open");
  checkoutModal.setAttribute("aria-hidden", "true");
  overlay.classList.remove("active");
});

document.querySelector(".checkout-form").addEventListener("submit", async event => {
  event.preventDefault();
  const form = event.currentTarget;
  const errorMessage = form.querySelector(".checkout-error");
  const submitButton = form.querySelector(".checkout-submit");
  const formData = new FormData(form);
  const data = Object.fromEntries(formData.entries());
  data.items = cart.map(item => ({ id: item.id, quantity: 1 }));
  errorMessage.textContent = "";
  submitButton.disabled = true;
  submitButton.textContent = "جارٍ تسجيل الطلب...";
  const whatsappWindow = window.open("about:blank", "_blank");
  try {
    const config = window.SADAN_SUPABASE_CONFIG;
    if (!config?.url || !config.publishableKey || config.publishableKey.startsWith("REPLACE_")) {
      throw new Error("إعداد اتصال Supabase غير مكتمل.");
    }
    const response = await fetch(`${config.url}/functions/v1/place-order`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
        apikey: config.publishableKey
      },
      body: JSON.stringify(data)
    });
    const result = await response.json();
    if (!response.ok) throw new Error(result.error || "تعذر تسجيل الطلب.");
    const message = `مرحبًا سدن، أود متابعة الطلب رقم ${result.order_number}.\nالاسم: ${data.name}\nالهاتف: ${data.phone}\nالمنطقة: ${data.area}\nالعنوان: ${data.address}\nملاحظات: ${data.notes || "لا توجد"}\nالمجموع: ${result.total} ر.ق\nطريقة الدفع: عند الاستلام`;
    const destination = `https://wa.me/${result.whatsapp}?text=${encodeURIComponent(message)}`;
    if (whatsappWindow) whatsappWindow.location.href = destination;
    else window.location.href = destination;
    cart = [];
    renderCart();
    form.reset();
    checkoutModal.classList.remove("open");
    checkoutModal.setAttribute("aria-hidden", "true");
    overlay.classList.remove("active");
  } catch (error) {
    if (whatsappWindow) whatsappWindow.close();
    errorMessage.textContent = error.message || "تعذر تسجيل الطلب. حاولي مرة أخرى.";
    console.error("Could not create Sadan order:", error);
  } finally {
    submitButton.disabled = false;
    submitButton.textContent = "تأكيد الطلب ومتابعة واتساب";
  }
});
