let products = [];

const translations = {
  ar: {
    freeDelivery:"توصيل مجاني داخل قطر للطلبات أكثر من 500 ر.ق",
    qatar:"قطر · الدوحة",
    closeAnnouncement:"إغلاق الإعلان",
    collection:"تشكيلة",
    luxury:"الراقية",
    heroTitle:"أناقة الأصالة وفخامة التصميم",
    heroCopy:"مجموعة العبايات والأزياء النسائية الراقية لعام 2027",
    exploreCollection:"اكتشفي المجموعة الآن",
    shopAbayas:"تسوّقي العبايات",
    footerDescription:"أناقة تعبر عنك، بتصاميم عربية معاصرة وشحن داخل دولة قطر.",
    whatsapp:"واتساب",
    commercialRegister:"رقم السجل التجاري",
    shop:"تسوّقي",
    newArrivals:"وصل حديثاً",
    abayas:"عبايات",
    dresses:"فساتين",
    sets:"أطقم",
    accessories:"طرح وإكسسوارات",
    customerService:"خدمة العملاء",
    contactUs:"تواصل معنا",
    shipping:"الشحن والتوصيل",
    returns:"الاستبدال والإرجاع",
    faq:"الأسئلة الشائعة",
    instagram:"إنستغرام",
    adminDashboard:"لوحة التحكم",
    contactUsTitle:"تواصلي معنا",
    sadanWhatsapp:"تواصل عبر واتساب",
    copyright:"© 2027 سدن. جميع الحقوق محفوظة",
    phone:"رقم الهاتف",
    home:"الرئيسية",
    womenFashion:"ملابس نسائية",
    eveningDresses:"فساتين ومناسبات",
    bestsellers:"القطع الأكثر مبيعاً",
    aboutSadan:"عن سدن",
    featuredChoices:"اختيارات سدن المميزة",
    all:"الكل",
    ourStory:"حكايتنا",
    storyTitle:"نصوغ الأنوثة بلمسة عربية أصيلة",
    storyCopy:"منذ البداية، آمنّا بأن الموضة ليست مجرد أناقة، بل طريقة تعبير. لذلك نصمم كل قطعة لتجمع بين التفاصيل الراقية والراحة التي تستحقينها.",
    shopCollection:"تسوّقي المجموعة",
    stayCloser:"كوني الأقرب",
    joinSadan:"اشتركي في عالم سدن",
    shoppingBag:"حقيبة التسوق",
    close:"إغلاق",
    total:"المجموع",
    checkoutWhatsApp:"إتمام الطلب عبر واتساب",
    deliveryDetails:"بيانات التوصيل",
    fullName:"الاسم الكامل",
    area:"المنطقة",
    address:"العنوان بالتفصيل",
    notes:"ملاحظات إضافية",
    optional:"(اختياري)",
    confirmWhatsApp:"تأكيد الطلب ومتابعة واتساب",
    searchPlaceholder:"عباية، فستان، شال، إكسسوارات...",
    searchTitle:"عن ماذا تبحثين؟",
    newsletterPlaceholder:"بريدك الإلكتروني",
    newsletterEmail:"البريد الإلكتروني",
    subscribe:"اشتراك",
    newOrder:"طلب جديد · قطر",
    codDetails:"الدفع عند الاستلام حاليًا. ستُسجل بيانات الطلب لإدارته من لوحة سدن.",
    emptyCart:"حقيبتك فارغة",
    emptyProducts:"لا توجد منتجات في هذا القسم بعد.",
    addToCart:"أضيفي للسلة",
    removeFavorite:"إزالة من المفضلة",
    addFavorite:"إضافة إلى المفضلة",
    remove:"حذف",
    showAll:"عرض الكل",
    codAvailable:"الدفع عند الاستلام متاح حاليًا، والدفع الإلكتروني يُفعّل لاحقًا.",
    electronicPayment:"الدفع الإلكتروني — قريبًا",
    loadingProducts:"جارٍ تحميل المنتجات...",
    favorites:"مفضلتك",
    menu:"القائمة",
    search:"البحث",
    cart:"السلة",
    favorite:"المفضلة",
    dailyAbayas:"عبايات يومية",
    occasionAbayas:"عبايات مناسبات",
    luxuryDresses:"فساتين راقية",
    casualWear:"ملابس كاجوال",
    codFailed:"خدمة الاشتراك غير متاحة حاليًا؛ لم يتم تسجيل البريد الإلكتروني."
  },
  en: {
    freeDelivery:"Free delivery within Qatar for orders over 500 QAR",
    qatar:"Qatar · Doha",
    closeAnnouncement:"Close announcement",
    collection:"Collection",
    luxury:"Luxury",
    heroTitle:"Timeless elegance with refined design",
    heroCopy:"Luxury abayas and women's fashion for 2027",
    exploreCollection:"Explore the collection",
    shopAbayas:"Shop abayas",
    footerDescription:"Elegance that expresses you, with modern Arabic designs and delivery across Qatar.",
    whatsapp:"WhatsApp",
    commercialRegister:"Commercial Registration",
    shop:"Shop",
    newArrivals:"New arrivals",
    abayas:"Abayas",
    dresses:"Dresses",
    sets:"Sets",
    accessories:"Scarves & accessories",
    customerService:"Customer service",
    contactUs:"Contact us",
    shipping:"Shipping & delivery",
    returns:"Exchanges & returns",
    faq:"Frequently asked questions",
    instagram:"Instagram",
    adminDashboard:"Admin dashboard",
    contactUsTitle:"Connect with us",
    sadanWhatsapp:"Connect on WhatsApp",
    copyright:"© 2027 Sadan. All rights reserved",
    phone:"Phone number",
    home:"Home",
    womenFashion:"Women's fashion",
    eveningDresses:"Dresses & occasions",
    bestsellers:"Best sellers",
    aboutSadan:"About Sadan",
    featuredChoices:"Sadan's featured picks",
    all:"All",
    ourStory:"Our story",
    storyTitle:"Shaping femininity with an authentic Arabic touch",
    storyCopy:"From the beginning, we believed fashion is more than elegance—it is a way of expression. Every piece combines refined details with the comfort you deserve.",
    shopCollection:"Shop the collection",
    stayCloser:"Stay closer",
    joinSadan:"Join the world of Sadan",
    shoppingBag:"Shopping bag",
    close:"Close",
    total:"Total",
    checkoutWhatsApp:"Complete order via WhatsApp",
    deliveryDetails:"Delivery details",
    fullName:"Full name",
    area:"Area",
    address:"Full address",
    notes:"Additional notes",
    optional:"(Optional)",
    confirmWhatsApp:"Confirm order & continue to WhatsApp",
    searchPlaceholder:"Abaya, dress, scarf, accessories...",
    searchTitle:"What are you looking for?",
    newsletterPlaceholder:"Your email address",
    newsletterEmail:"Email address",
    subscribe:"Subscribe",
    newOrder:"New order · Qatar",
    codDetails:"Cash on delivery is available. Your order details will be saved for Sadan's dashboard.",
    emptyCart:"Your shopping bag is empty",
    emptyProducts:"No products in this category yet.",
    addToCart:"Add to bag",
    removeFavorite:"Remove from favorites",
    addFavorite:"Add to favorites",
    remove:"Remove",
    showAll:"View all",
    codAvailable:"Cash on delivery is currently available. Online payment will be enabled later.",
    electronicPayment:"Online payment — coming soon",
    loadingProducts:"Loading products...",
    favorites:"Favorites",
    menu:"Menu",
    search:"Search",
    cart:"Cart",
    favorite:"Favorites",
    dailyAbayas:"Daily abayas",
    occasionAbayas:"Occasion abayas",
    luxuryDresses:"Luxury dresses",
    casualWear:"Modest casual",
    codFailed:"Subscription service is unavailable; your email was not saved."
  }
};

function applyLanguage(language) {
  const isEnglish = language === "en";
  document.documentElement.lang = isEnglish ? "en" : "ar";
  document.documentElement.dir = isEnglish ? "ltr" : "rtl";
  document.body.classList.toggle("english", isEnglish);
  document.querySelectorAll("[data-i18n]").forEach(element => {
    const key = element.dataset.i18n;
    if (translations[language][key]) element.textContent = translations[language][key];
  });
  document.querySelectorAll("[data-i18n-aria]").forEach(element => {
    const key = element.dataset.i18nAria;
    if (translations[language][key]) element.setAttribute("aria-label", translations[language][key]);
  });
  document.querySelectorAll("[data-i18n-placeholder]").forEach(element => {
    const key = element.dataset.i18nPlaceholder;
    if (translations[language][key]) element.placeholder = translations[language][key];
  });
  document.getElementById("language-toggle").textContent = isEnglish ? "EN" : "AR";
  document.getElementById("language-toggle").setAttribute("aria-label", isEnglish ? "Switch to Arabic" : "Switch to English");
  localStorage.setItem("sadan-language", language);
  renderDynamicLanguage(language);
  renderProducts(products);
  renderCart();
}


const productNamesEn = {
  "عباية لمعة الندى": "Neda Abaya",
  "عباية حرير العقيق": "Aqiq Silk Abaya",
  "عباية طرحة الزهور": "Flower Sheyla Abaya",
  "طقم سحر المساء": "Evening Charm Set",
  "شال حرير سدن": "Sadan Silk Scarf",
  "طرحة شيفون روز": "Rose Chiffon Sheyla",
  "بروش لؤلؤ للطرحة": "Pearl Sheyla Brooch",
  "طقم إكسسوارات سدن": "Sadan Accessories Set"
};

function currentLanguage() {
  return document.documentElement.lang === "en" ? "en" : "ar";
}

function productName(product) {
  return currentLanguage() === "en" ? (productNamesEn[product.name] || product.name) : product.name;
}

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

function renderDynamicLanguage(language) {
  const t = translations[language];
  const searchInput = document.getElementById("search-input");
  const headerSearch = document.getElementById("header-search");
  if (searchInput) {
    searchInput.placeholder = t.searchPlaceholder;
    searchInput.closest(".search-modal")?.querySelector("label")?.replaceChildren(t.searchTitle);
  }
  if (headerSearch) headerSearch.placeholder = language === "en" ? "Search" : "البحث";
  document.querySelectorAll(".newsletter-form input").forEach(input => {
    input.placeholder = t.newsletterPlaceholder;
    input.setAttribute("aria-label", t.newsletterEmail);
  });
  document.querySelectorAll(".newsletter-form button").forEach(button => button.textContent = t.subscribe);
  document.querySelectorAll(".delivery-note").forEach(el => el.textContent = t.codAvailable);
  document.querySelectorAll(".payment-placeholder").forEach(el => el.textContent = t.electronicPayment);
  document.querySelectorAll(".checkout-form > .eyebrow").forEach(el => el.textContent = t.newOrder);
  document.querySelectorAll(".checkout-form > small").forEach(el => el.textContent = t.codDetails);
  document.querySelectorAll(".text-link.dark").forEach(el => el.childNodes[0].textContent = `${t.showAll} `);
  document.querySelectorAll(".empty-cart").forEach(el => el.textContent = t.emptyCart);
  document.querySelectorAll(".floating-whatsapp").forEach(el => el.textContent = t.whatsapp);
  document.querySelectorAll(".floating-instagram").forEach(el => el.textContent = t.instagram);
  document.querySelectorAll(".menu-btn").forEach(el => el.setAttribute("aria-label", t.menu));
  document.querySelectorAll("[data-open-search]").forEach(el => el.setAttribute("aria-label", t.search));
  document.querySelectorAll("[data-open-cart]").forEach(el => el.setAttribute("aria-label", t.cart));
  document.querySelectorAll(".favorite-header").forEach(el => el.setAttribute("aria-label", t.favorite));
  document.querySelectorAll("[data-open-cart] small").forEach(el => el.textContent = t.cart);
  document.querySelectorAll(".favorite-header small").forEach(el => el.textContent = t.favorite);
}

const savedLanguage = localStorage.getItem("sadan-language");
applyLanguage(savedLanguage === "en" ? "en" : "ar");
document.getElementById("language-toggle").addEventListener("click", () => {
  applyLanguage(document.documentElement.lang === "ar" ? "en" : "ar");
});

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, character => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[character]);
}

function safeImageUrl(value) {
  const rawValue = String(value ?? "").trim();
  if (/^uploads\/products\/[a-zA-Z0-9._/-]+$/.test(rawValue)) {
    return escapeHtml(rawValue);
  }
  try {
    const url = new URL(rawValue);
    return url.protocol === "https:" ? escapeHtml(url.href) : "";
  } catch {
    return "";
  }
}

function renderProducts(items) {
  grid.innerHTML = items.length ? items.map(product => {
    const image = safeImageUrl(product.image);
    const language = currentLanguage();
    const name = productName(product);
    const priceLocale = language === "en" ? "en-US" : "ar-QA";
    const currency = language === "en" ? " QAR" : " ر.ق";
    const tagTranslations = {
      "جديد": "New",
      "حصري": "Exclusive",
      "الأكثر مبيعاً": "Best seller",
      "حرير ناعم": "Soft silk"
    };
    const tag = language === "en" ? (tagTranslations[product.tag] || product.tag) : product.tag;
    const favoriteLabel = translations[language][favoriteIds.has(product.id) ? "removeFavorite" : "addFavorite"];
    return `
      <article class="product-card" data-category="${escapeHtml(product.category)}">
        <div class="product-image">
          <img ${image ? `src="${image}"` : ""} alt="${escapeHtml(name)}" loading="lazy">
          ${tag ? `<span class="tag">${escapeHtml(tag)}</span>` : ""}
          <button class="wishlist${favoriteIds.has(product.id) ? " active" : ""}" type="button" aria-label="${escapeHtml(favoriteLabel)}">
            <svg viewBox="0 0 24 24"><path d="M20.5 5.5c-1.8-2-4.8-1.7-6.5.3L12 8l-2-2.2c-1.7-2-4.7-2.3-6.5-.3-2 2.2-1.5 5.6.7 7.7L12 20l7.8-6.8c2.2-2.1 2.7-5.5.7-7.7Z"/></svg>
          </button>
        </div>
        <div class="product-info">
          <h3 class="product-name">${escapeHtml(name)}</h3>
          <div class="product-meta">
            <span class="price">${Number(product.price).toLocaleString(priceLocale)}${currency}</span>
            <div class="colors">${product.colors.filter(color => typeof color === "string" && /^#[0-9a-fA-F]{6}$/.test(color)).map(color => `<span class="color" style="background:${color}"></span>`).join("")}</div>
          </div>
        </div>
        <button class="quick-add" type="button" data-id="${escapeHtml(product.id)}">${translations[language].addToCart}</button>
      </article>
    `;
  }).join("") : `<p class="empty-products">${translations[currentLanguage()].emptyProducts}</p>`;
}

function renderCart() {
  const language = currentLanguage();
  const priceLocale = language === "en" ? "en-US" : "ar-QA";
  const currency = language === "en" ? " QAR" : " ر.ق";
  cartCount.textContent = cart.length;
  cartItems.innerHTML = cart.length ? cart.map((item, index) => `
    <div class="cart-item">
      <img src="${safeImageUrl(item.image)}" alt="${escapeHtml(productName(item))}">
      <div><h4>${escapeHtml(productName(item))}</h4><span>${Number(item.price).toLocaleString(priceLocale)}${currency}</span></div>
      <button class="remove-item" type="button" data-index="${index}" aria-label="${translations[language].remove}">×</button>
    </div>
  `).join("") : `<p class="empty-cart">${translations[language].emptyCart}</p>`;
  cartTotal.textContent = `${cart.reduce((sum, item) => sum + item.price, 0).toLocaleString(priceLocale)}${currency}`;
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
  document.getElementById("products").querySelector("h2").textContent = translations[currentLanguage()].favorites;
  document.getElementById("abayas").scrollIntoView({ behavior: "smooth" });
});

document.getElementById("header-search").addEventListener("input", event => {
  showingFavorites = false;
  const query = event.target.value.trim();
  const normalized = query.toLocaleLowerCase();
  renderProducts(query ? products.filter(product =>
    product.name.includes(query) ||
    productName(product).toLocaleLowerCase().includes(normalized)
  ) : products);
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
  const normalized = query.toLocaleLowerCase();
  renderProducts(query ? products.filter(product =>
    product.name.includes(query) ||
    productName(product).toLocaleLowerCase().includes(normalized) ||
    product.category.includes(query)
  ) : products);
});

document.querySelector(".announcement button").addEventListener("click", event => {
  event.currentTarget.parentElement.remove();
});

document.querySelector(".newsletter-form").addEventListener("submit", event => {
  event.preventDefault();
  document.querySelector(".newsletter-status").textContent =
    translations[currentLanguage()].codFailed;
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
