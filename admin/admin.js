import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const config = window.SADAN_SUPABASE_CONFIG;
const configured = Boolean(config?.url && config.publishableKey && !config.publishableKey.startsWith("REPLACE_"));
const supabase = configured ? createClient(config.url, config.publishableKey) : null;
const authView = document.getElementById("auth-view");
const dashboardView = document.getElementById("dashboard-view");
const loginForm = document.getElementById("login-form");
const loginMessage = document.getElementById("login-message");
const adminMessage = document.getElementById("admin-message");
const productsList = document.getElementById("products-list");
const ordersList = document.getElementById("orders-list");
const productForm = document.getElementById("save-product-form");
const changePasswordForm = document.getElementById("change-password-form");
const passwordMessage = document.getElementById("password-message");
const categoryNames = { abaya: "عبايات", dress: "فساتين", set: "أطقم", accessories: "طرح وإكسسوارات" };
const statusNames = {
  new: "جديد", confirmed: "تم التأكيد", preparing: "قيد التجهيز",
  shipped: "تم الشحن", delivered: "تم التسليم", cancelled: "ملغي"
};
const transitions = {
  new: ["confirmed", "cancelled"],
  confirmed: ["preparing", "cancelled"],
  preparing: ["shipped", "cancelled"],
  shipped: ["delivered"],
  delivered: [],
  cancelled: ["new"]
};
let products = [];

function escapeHtml(value) {
  return String(value ?? "").replace(/[&<>"']/g, character => ({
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

function showMessage(element, message) {
  element.textContent = message;
  element.classList.toggle("hidden", !message);
}

function showLogin() {
  authView.classList.remove("hidden");
  dashboardView.classList.add("hidden");
}

function showDashboard() {
  authView.classList.add("hidden");
  dashboardView.classList.remove("hidden");
}

async function adminRequest(body) {
  const { data, error } = await supabase.functions.invoke("admin-api", body ? { body } : { method: "GET" });
  if (error) {
    let message = error.message || "تعذر الاتصال بلوحة الإدارة.";
    try {
      const response = error.context;
      if (response instanceof Response) {
        const result = await response.json();
        if (result.error) message = result.error;
      }
    } catch {
      message = error.message || message;
    }
    throw new Error(message);
  }
  if (data?.error) throw new Error(data.error);
  return data;
}

function formatPrice(value) {
  return Number(value).toLocaleString("ar-QA", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

function formatDate(value) {
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "—" : new Intl.DateTimeFormat("ar-QA", {
    dateStyle: "short", timeStyle: "short"
  }).format(date);
}

function renderProducts() {
  productsList.innerHTML = products.length ? products.map(product => `
    <tr>
      <td><div class="product-cell"><img ${safeImageUrl(product.image_url) ? `src="${safeImageUrl(product.image_url)}"` : ""} alt=""><strong>${escapeHtml(product.name)}</strong></div></td>
      <td>${escapeHtml(categoryNames[product.category] || product.category)}</td>
      <td>${formatPrice(product.price)} ر.ق</td>
      <td>${escapeHtml(product.stock)}</td>
      <td><span class="pill ${product.active ? "delivered" : ""}">${product.active ? "نشط" : "مخفي"}</span></td>
      <td><div class="actions">
        <button class="small-button" type="button" data-edit-product="${escapeHtml(product.id)}">تعديل</button>
        <button class="small-button" type="button" data-product-active="${escapeHtml(product.id)}" data-active="${String(product.active)}">${product.active ? "إخفاء" : "تفعيل"}</button>
      </div></td>
    </tr>
  `).join("") : `<tr><td colspan="6" class="empty">لا توجد منتجات.</td></tr>`;
}

function renderOrders(orders) {
  document.getElementById("orders-count").textContent = `${orders.length} طلب`;
  ordersList.innerHTML = orders.length ? orders.map(order => {
    const nextStatuses = [order.status, ...(transitions[order.status] || [])];
    const options = nextStatuses.map(status =>
      `<option value="${status}" ${status === order.status ? "selected" : ""}>${statusNames[status]}</option>`
    ).join("");
    return `
      <tr>
        <td class="order-reference"><bdi dir="ltr"><strong>${escapeHtml(order.order_number)}</strong></bdi></td>
        <td class="order-customer" dir="auto">${escapeHtml(order.customer_name)}</td>
        <td class="order-products" dir="auto">
          ${escapeHtml(order.item_summary || "—")}
          ${order.notes ? `<small class="order-notes" dir="auto">ملاحظة: ${escapeHtml(order.notes)}</small>` : ""}
        </td>
        <td class="order-contact">
          <bdi class="contact-phone" dir="ltr">${escapeHtml(order.phone)}</bdi>
          <span class="contact-location" dir="auto">
            <strong>المنطقة:</strong> ${escapeHtml(order.area)}
            <br><strong>العنوان:</strong> ${escapeHtml(order.address)}
          </span>
        </td>
        <td class="order-total"><bdi>${formatPrice(order.total)} ر.ق</bdi></td>
        <td class="order-date"><time dir="auto" datetime="${escapeHtml(order.created_at)}">${escapeHtml(formatDate(order.created_at))}</time></td>
        <td><span class="pill ${order.status === "new" ? "new" : order.status === "delivered" ? "delivered" : ""}">${escapeHtml(statusNames[order.status] || order.status)}</span></td>
        <td><form class="actions" data-order-form="${escapeHtml(order.id)}">
          <select name="status" aria-label="حالة الطلب">${options}</select>
          <button class="small-button" type="submit">حفظ</button>
        </form></td>
      </tr>
    `;
  }).join("") : `<tr><td colspan="8" class="empty">لا توجد طلبات بعد.</td></tr>`;
}

document.querySelectorAll(".sidebar nav a").forEach(link => {
  link.addEventListener("click", () => {
    document.querySelector(".sidebar nav a.active")?.classList.remove("active");
    link.classList.add("active");
  });
});

function renderDashboard(data) {
  products = data.products || [];
  renderProducts();
  renderOrders(data.orders || []);
  document.getElementById("stat-products").textContent = data.stats.products;
  document.getElementById("stat-orders").textContent = data.stats.orders;
  document.getElementById("stat-new-orders").textContent = data.stats.new_orders;
  document.getElementById("stat-revenue").textContent = formatPrice(data.stats.revenue);
}

async function loadDashboard() {
  showMessage(adminMessage, "");
  const data = await adminRequest();
  renderDashboard(data);
  showDashboard();
}

function resetProductForm() {
  productForm.reset();
  productForm.elements.id.value = "";
  productForm.elements.stock.value = "0";
  productForm.elements.colors.value = "#142f50, #e8b9b8";
  productForm.elements.active.checked = true;
  productForm.elements.image_url.required = false;
  document.getElementById("product-form-title").textContent = "إضافة منتج";
  document.getElementById("save-product-button").textContent = "إضافة المنتج";
  document.getElementById("cancel-edit-button").classList.add("hidden");
}

async function refreshDashboard() {
  try {
    renderDashboard(await adminRequest());
    showMessage(adminMessage, "");
  } catch (error) {
    showMessage(adminMessage, error.message || "تعذر تحديث البيانات.");
  }
}

if (!configured) {
  showMessage(loginMessage, "أكملي إعداد مفتاح Supabase العام في supabase-config.js.");
} else {
  const { data: sessionData, error: sessionError } = await supabase.auth.getSession();
  if (sessionError) showMessage(loginMessage, "تعذر التحقق من جلسة الدخول.");
  if (sessionData.session) {
    try {
      const { data } = await supabase.auth.getUser();
      document.getElementById("admin-email").textContent = data.user?.email || "";
      await loadDashboard();
    } catch (error) {
      showLogin();
      showMessage(loginMessage, error.message || "تعذر فتح لوحة الإدارة.");
    }
  }

  supabase.auth.onAuthStateChange((_event, session) => {
    if (!session) showLogin();
  });
}

loginForm.addEventListener("submit", async event => {
  event.preventDefault();
  if (!supabase) return;
  const button = loginForm.querySelector("button[type=submit]");
  button.disabled = true;
  showMessage(loginMessage, "");
  try {
    const { error } = await supabase.auth.signInWithPassword({
      email: loginForm.elements.email.value.trim(),
      password: loginForm.elements.password.value
    });
    if (error) throw new Error("تعذر تسجيل الدخول؛ تحققي من البريد وكلمة المرور.");
    const { data } = await supabase.auth.getUser();
    document.getElementById("admin-email").textContent = data.user?.email || "";
    await loadDashboard();
  } catch (error) {
    await supabase.auth.signOut();
    showLogin();
    showMessage(loginMessage, error.message || "تعذر تسجيل الدخول.");
  } finally {
    button.disabled = false;
  }
});

document.getElementById("logout-button").addEventListener("click", async () => {
  const { error } = await supabase.auth.signOut();
  if (error) showMessage(adminMessage, "تعذر تسجيل الخروج. حاولي مرة أخرى.");
  else showLogin();
});

changePasswordForm.addEventListener("submit", async event => {
  event.preventDefault();
  if (!supabase) return;
  const button = changePasswordForm.querySelector("button[type=submit]");
  const password = changePasswordForm.elements.password.value;
  const confirmation = changePasswordForm.elements.password_confirmation.value;
  passwordMessage.classList.remove("error");
  showMessage(passwordMessage, "");

  if (password !== confirmation) {
    passwordMessage.classList.add("error");
    showMessage(passwordMessage, "كلمتا المرور غير متطابقتين.");
    return;
  }

  button.disabled = true;
  try {
    const { error } = await supabase.auth.updateUser({ password });
    if (error) throw error;
    changePasswordForm.reset();
    showMessage(passwordMessage, "تم تحديث كلمة المرور بنجاح.");
  } catch (error) {
    passwordMessage.classList.add("error");
    showMessage(passwordMessage, error.message || "تعذر تحديث كلمة المرور.");
  } finally {
    button.disabled = false;
  }
});

productsList.addEventListener("click", async event => {
  const editButton = event.target.closest("[data-edit-product]");
  if (editButton) {
    const product = products.find(item => String(item.id) === editButton.dataset.editProduct);
    if (!product) return;
    productForm.elements.id.value = product.id;
    productForm.elements.name.value = product.name;
    productForm.elements.category.value = product.category;
    productForm.elements.price.value = product.price;
    productForm.elements.stock.value = product.stock;
    productForm.elements.image_url.value = product.image_url;
    productForm.elements.tag.value = product.tag || "";
    productForm.elements.colors.value = (product.colors_json || []).join(", ");
    productForm.elements.active.checked = Boolean(product.active);
    document.getElementById("product-form-title").textContent = "تعديل المنتج";
    document.getElementById("save-product-button").textContent = "حفظ التعديلات";
    document.getElementById("cancel-edit-button").classList.remove("hidden");
    document.getElementById("product-form").scrollIntoView({ behavior: "smooth" });
    return;
  }

  const activeButton = event.target.closest("[data-product-active]");
  if (!activeButton) return;
  activeButton.disabled = true;
  try {
    await adminRequest({
      action: "set_product_active",
      id: activeButton.dataset.productActive,
      active: activeButton.dataset.active !== "true"
    });
    await refreshDashboard();
  } catch (error) {
    showMessage(adminMessage, error.message || "تعذر تحديث المنتج.");
  } finally {
    activeButton.disabled = false;
  }
});

ordersList.addEventListener("submit", async event => {
  const form = event.target.closest("[data-order-form]");
  if (!form) return;
  event.preventDefault();
  const button = form.querySelector("button");
  button.disabled = true;
  try {
    await adminRequest({
      action: "set_order_status",
      order_id: form.dataset.orderForm,
      status: form.elements.status.value
    });
    await refreshDashboard();
  } catch (error) {
    showMessage(adminMessage, error.message || "تعذر تحديث حالة الطلب.");
  } finally {
    button.disabled = false;
  }
});

productForm.addEventListener("submit", async event => {
  event.preventDefault();
  const button = document.getElementById("save-product-button");
  button.disabled = true;
  showMessage(adminMessage, "");
  try {
    const formData = new FormData(productForm);
    let imageUrl = String(formData.get("image_url") || "").trim();
    const imageFile = formData.get("image_file");
    if (imageFile instanceof File && imageFile.size > 0) {
      const uploadData = new FormData();
      uploadData.set("action", "upload_image");
      uploadData.set("file", imageFile);
      const { data, error } = await supabase.functions.invoke("admin-api", { body: uploadData });
      if (error) throw new Error("تعذر رفع الصورة. تحققي من إعداد Supabase Storage.");
      if (data?.error) throw new Error(data.error);
      imageUrl = data.image_url;
    }
    if (!imageUrl) throw new Error("أدخلي رابط الصورة أو ارفعي صورة جديدة.");

    const product = {
      name: String(formData.get("name") || "").trim(),
      category: formData.get("category"),
      price: formData.get("price"),
      stock: formData.get("stock"),
      image_url: imageUrl,
      tag: String(formData.get("tag") || "").trim(),
      colors: String(formData.get("colors") || "").split(",").map(color => color.trim()).filter(Boolean),
      active: productForm.elements.active.checked
    };
    const id = String(formData.get("id") || "");
    if (id) product.id = id;
    await adminRequest({ action: "save_product", product });
    resetProductForm();
    await refreshDashboard();
    document.getElementById("products").scrollIntoView({ behavior: "smooth" });
  } catch (error) {
    showMessage(adminMessage, error.message || "تعذر حفظ المنتج.");
  } finally {
    button.disabled = false;
  }
});

document.getElementById("cancel-edit-button").addEventListener("click", resetProductForm);
