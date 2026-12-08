// ── Products API Calls ─────────────────────────

const getProducts = async () => {
  return await apiCall("/products");
};

const getProductsByCategory = async (category) => {
  return await apiCall(`/products?category=${category}`);
};

const searchProducts = async (search) => {
  return await apiCall(`/products?search=${search}`);
};

const getProduct = async (id) => {
  return await apiCall(`/products/${id}`);
};

const addProduct = async (product) => {
  return await apiCall("/products", "POST", product);
};

const updateProduct = async (id, product) => {
  return await apiCall(`/products/${id}`, "PUT", product);
};

const deleteProduct = async (id) => {
  return await apiCall(`/products/${id}`, "DELETE");
};

// ── Quantity state per product ─────────────────
// Tracks selected quantity for each product card
// before the user clicks "Add"
const productQty = {};

const getQty = (productId) => productQty[productId] || 1;

// Most the customer may add for each card (stock-limited). 99 = no stock limit set.
const productLimit = {};
const limitOf = (productId) => productLimit[productId] || 99;

const setQty = (productId, delta) => {
  const current = getQty(productId);
  const newQty  = Math.max(1, Math.min(limitOf(productId), current + delta));
  productQty[productId] = newQty;

  const qtyEl = document.getElementById(`qty-${productId}`);
  if (qtyEl) qtyEl.textContent = newQty;
  if (delta > 0 && current >= limitOf(productId) && typeof showNotification === "function") {
    showNotification(`Only ${limitOf(productId)} available`, "error", "alert-circle");
  }
};

// ── Size (variant) state per product ───────────
// Which size button is selected on each card.
// Sold-out sizes are hidden. The card opens on the size customers buy most; until
// there are orders, it opens on the first (cheapest) size that is available.
const productVariant = {};
const sellableVariants = (product) => (product.variants || []).filter((v) => v.inStock !== false && v.available !== false);
const defaultVariant   = (product) => {
  const list = sellableVariants(product);
  return list.find((v) => v.popular) || list[0] || null;
};
const selectedVariantOf = (product) => productVariant[product.id] || defaultVariant(product);

// ── Render Product Card ────────────────────────
const renderProductCard = (product) => {
  const variants = sellableVariants(product);                       // sold-out sizes are hidden
  const v        = variants.length ? selectedVariantOf(product) : null;
  const soldOut  = !product.inStock || product.available === false || ((product.variants || []).length > 0 && !v);

  // How many can be bought: the selected size's stock (or the product's, when it has no sizes)
  const limit = soldOut ? 0 : (v ? (v.maxQty ?? 99) : (product.maxQty ?? 99));
  productLimit[product.id] = limit || 1;
  if (getQty(product.id) > (limit || 1)) productQty[product.id] = limit || 1;

  // With sizes, the card shows the selected size's price. Without, the product's own.
  const price    = v ? v.price         : product.price;
  const original = v ? v.originalPrice : product.originalPrice;
  const discount = v ? v.discount      : product.discount;
  const unit     = v ? v.size          : product.unit;

  const imageHTML = product.imageUrl
    ? `<img src="${product.imageUrl}" alt="${product.name}" style="width:100%;height:100%;object-fit:cover;" />`
    : `<span style="color:var(--text-secondary)">${icon("sprout", 48)}</span>`;

  const badgeHTML = product.badge ? `<span class="badge">${product.badge}</span>` : "";

  const stars = "★".repeat(Math.floor(product.rating)) +
                (product.rating % 1 >= 0.5 ? "½" : "") +
                "☆".repeat(5 - Math.ceil(product.rating));

  const variantHTML = variants.length ? `
    <div class="variant-btns">
      ${variants.map((x) => `
        <button class="variant-btn ${v && x.id === v.id ? "active" : ""}" ${x.inStock ? "" : "disabled"}
          onclick="event.stopPropagation(); selectVariant('${product.id}', '${x.id}', this)">${escapeHTML(x.size)}</button>
      `).join("")}
    </div>` : "";

  const showOriginal = original && original > price;

  return `
    <div class="product-card" data-product='${JSON.stringify(product).replace(/'/g, "&#39;")}' onclick="goToProduct('${product.id}')">

      <div class="product-image">
        ${imageHTML}
        ${badgeHTML}
      </div>

      <div class="product-info">
        <div class="product-brand">${product.brand}</div>
        <div class="product-name">${product.name}</div>
        <div class="product-desc">${product.desc}</div>

        <div class="product-rating">
          <span style="color:#F59E0B">${stars}</span>
          <span style="color:#94A3B8;font-size:11px;">${product.rating} (${product.reviews})</span>
        </div>

        ${variantHTML}

        <div class="product-footer">
          <div class="left-line" id="left-${product.id}">${limit > 0 && limit <= 5 ? "Only " + limit + " left" : ""}</div>
          <div>
            <div id="orig-${product.id}" style="text-decoration:line-through;color:#94A3B8;font-size:11px;line-height:1;min-height:11px;">${showOriginal ? "₹" + original : ""}</div>
            <div class="price-row" style="display:flex;align-items:center;gap:5px;margin-top:2px;">
              <span class="product-price">
                <span id="price-${product.id}">₹${price}</span>
                <span id="unit-${product.id}" style="font-size:10px;color:#94A3B8;font-weight:400;">/${escapeHTML(unit)}</span>
              </span>
              <span id="disc-${product.id}" style="background:#FEF9C3;color:#A16207;font-size:10px;font-weight:700;padding:2px 7px;border-radius:20px;display:${discount > 0 ? "inline-block" : "none"};">${discount > 0 ? discount + "% OFF" : ""}</span>
            </div>
          </div>

          <div class="save-line" id="sav-${product.id}">${showOriginal ? "You save ₹" + (original - price) : ""}</div>

          <div class="product-actions">
            <div class="qty-selector">
              <button class="qty-btn" onclick="event.stopPropagation(); setQty('${product.id}', -1)">−</button>
              <span class="qty-value" id="qty-${product.id}">1</span>
              <button class="qty-btn" onclick="event.stopPropagation(); setQty('${product.id}', 1)">+</button>
            </div>
            <button class="btn-add-cart" ${soldOut ? "disabled" : ""}
              onclick="event.stopPropagation(); handleAddToCartClick(this)">
              ${soldOut ? "Out of stock" : "Add to Cart"}
            </button>
          </div>
        </div>

      </div>
    </div>
  `;
};

// ── Pick a size on a card: swap the price shown ─
const selectVariant = (productId, variantId, btn) => {
  const card    = btn.closest(".product-card");
  const product = JSON.parse(card.dataset.product.replace(/&#39;/g, "'"));
  const v       = (product.variants || []).find((x) => x.id === variantId);
  if (!v || v.inStock === false || v.available === false) return;

  productVariant[productId] = v;
  card.querySelectorAll(".variant-btn").forEach((b) => b.classList.toggle("active", b === btn));

  document.getElementById(`price-${productId}`).textContent = `₹${v.price}`;
  document.getElementById(`unit-${productId}`).textContent  = `/${v.size}`;
  document.getElementById(`orig-${productId}`).textContent  = v.originalPrice && v.originalPrice > v.price ? `₹${v.originalPrice}` : "";
  // the new size may have fewer units: re-cap the quantity and the "Only N left" note
  productLimit[productId] = v.maxQty ?? 99;
  if (getQty(productId) > productLimit[productId]) {
    productQty[productId] = productLimit[productId];
    const q = document.getElementById(`qty-${productId}`); if (q) q.textContent = productLimit[productId];
  }
  const left = document.getElementById(`left-${productId}`);
  if (left) left.textContent = productLimit[productId] <= 5 ? `Only ${productLimit[productId]} left` : "";
  const sav = document.getElementById(`sav-${productId}`);
  if (sav) sav.textContent = v.originalPrice && v.originalPrice > v.price ? `You save ₹${v.originalPrice - v.price}` : "";
  const disc = document.getElementById(`disc-${productId}`);
  disc.textContent   = v.discount > 0 ? `${v.discount}% OFF` : "";
  disc.style.display = v.discount > 0 ? "inline-block" : "none";
};

// ── Add to cart with selected quantity and size ─
const handleAddToCartClick = (btn) => {
  const card    = btn.closest(".product-card");
  const product = JSON.parse(card.dataset.product.replace(/&#39;/g, "'"));
  const qty     = getQty(product.id);
  const v       = (product.variants || []).length ? selectedVariantOf(product) : null;
  addToCart(product.id, product.name, product, qty, v ? v.id : null, v ? v.size : null);
};

// ── Navigate to product detail page ────────────
const goToProduct = (id) => {
  const isRoot = !window.location.pathname.includes("/pages/");
  window.location.href = isRoot
    ? `pages/product.html?id=${id}`
    : `product.html?id=${id}`;
};
