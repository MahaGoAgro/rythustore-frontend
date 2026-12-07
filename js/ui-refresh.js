// RythuStore UI refresh: header search + mobile bottom nav. Loaded by header-drawer.js.
(function () {
  const me   = document.currentScript || {};
  const base = (me.src || "").replace(/js\/ui-refresh\.js.*$/, "");      // site root, e.g. https://site/ or ../
  const file = location.pathname.split("/").pop() || "index.html";
  const lang = () => localStorage.getItem("lang") === "te" ? "te" : "en";
  const T = {
    en: { home: "Home", cats: "Shop", cart: "Cart", orders: "Orders", me: "Account", search: "Search seeds, pesticides, fertilizers…" },
    te: { home: "హోమ్", cats: "షాప్", cart: "కార్ట్", orders: "ఆర్డర్లు", me: "ఖాతా", search: "విత్తనాలు, మందులు, ఎరువులు వెతకండి…" },
  };
  const ic = (n, s) => (typeof icon === "function" ? icon(n, s) : "");
  const NO_NAV = /^(login|register|forgot-password|reset-password|google-callback|checkout|admin.*)\.html$/;

  function addSearch() {
    const header = document.querySelector(".header");
    if (!header || header.querySelector(".hdr-search") || file === "products.html") return;
    const f = document.createElement("form");
    f.className = "hdr-search"; f.setAttribute("role", "search");
    f.innerHTML = `<input type="search" name="q" autocomplete="off" aria-label="Search" /><button type="submit" aria-label="Search">${ic("search", 18)}</button>`;
    f.querySelector("input").placeholder = T[lang()].search;
    f.onsubmit = (e) => {
      e.preventDefault();
      const q = f.q.value.trim();
      location.href = base + "pages/products.html" + (q ? "?search=" + encodeURIComponent(q) : "");
    };
    header.appendChild(f);
  }

  function addBottomNav() {
    if (NO_NAV.test(file) || document.querySelector(".bnav")) return;
    const L = T[lang()];
    const items = [
      ["index.html", "home", "home", base + "index.html"],
      ["products.html", "cats", "layout-grid", base + "pages/products.html"],
      ["cart.html", "cart", "shopping-cart", base + "pages/cart.html"],
      ["orders.html", "orders", "package", base + "pages/orders.html"],
      ["profile.html", "me", "user", base + "pages/profile.html"],
    ];
    const nav = document.createElement("nav");
    nav.className = "bnav"; nav.setAttribute("aria-label", "Main");
    nav.innerHTML = items.map(([f, k, i, href]) =>
      `<a href="${href}" class="${f === file ? "active" : ""}">${ic(i, 22)}<span>${L[k]}</span>${k === "cart" ? '<b class="bn-badge" id="bn-cart" style="display:none"></b>' : ""}</a>`).join("");
    document.body.appendChild(nav);
    document.body.classList.add("has-bnav");
    if (typeof refreshIcons === "function") refreshIcons();
    syncCart();
  }

  function syncCart() {                       // mirror the header's cart count onto the bottom-nav badge
    const src = document.getElementById("cart-count"), dst = document.getElementById("bn-cart");
    if (!src || !dst) return;
    const apply = () => { const n = src.textContent.trim(); const show = n && n !== "0" && src.style.display !== "none"; dst.textContent = n; dst.style.display = show ? "flex" : "none"; };
    apply(); new MutationObserver(apply).observe(src, { childList: true, characterData: true, subtree: true, attributes: true });
  }

  function relabel() {                        // language toggle
    const L = T[lang()], nav = document.querySelector(".bnav");
    if (nav) nav.querySelectorAll("a span").forEach((s, i) => (s.textContent = L[["home", "cats", "cart", "orders", "me"][i]]));
    const inp = document.querySelector(".hdr-search input"); if (inp) inp.placeholder = L.search;
  }

  // Three-bar menu: one capture-phase handler so it opens on tap/click even if the page's own onclick was lost.
  function wireMenu() {
    document.addEventListener("click", function (e) {
      const btn = e.target.closest && e.target.closest("#menu-btn");
      if (!btn) return;
      e.preventDefault(); e.stopImmediatePropagation();
      try {
        if (!document.getElementById("drawer") && typeof renderDrawer === "function") {
          renderDrawer(location.pathname.includes("/pages/") ? "../" : "");
        }
        const d = document.getElementById("drawer");
        if (d && d.classList.contains("open")) { if (typeof closeDrawer === "function") closeDrawer(); }
        else if (typeof openDrawer === "function") openDrawer();
      } catch (err) { console.error("Menu error:", err); }
    }, true);
  }

  function init() {
    wireMenu();
    let tries = 0;
    (function wait() {                        // header is rendered by renderHeader(); wait for it
      if (document.querySelector(".header") || ++tries > 40) {
        addSearch(); addBottomNav();
        document.addEventListener("click", (e) => { if (e.target.closest("#lang-toggle")) setTimeout(relabel, 50); });
      } else setTimeout(wait, 75);
    })();
  }
  document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", init) : init();
})();
