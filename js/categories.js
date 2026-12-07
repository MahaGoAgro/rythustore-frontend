// ── Single source of truth for categories ───────────────────────────
// Add, rename or reorder here and every page updates (nav tabs, home grid,
// filter chips, admin dropdown). Keep keys in sync with backend/src/utils/categories.js
// Telugu names are suggestions: edit the `te` text to whatever your farmers use.
const CATEGORIES = [
  { key: "SEEDS",                  en: "Seeds",                           te: "విత్తనాలు",                    icon: "sprout" },
  { key: "INSECTICIDES",           en: "Insecticides",                    te: "కీటకనాశకాలు",                  icon: "bug" },
  { key: "FUNGICIDES",             en: "Fungicides",                      te: "శిలీంధ్రనాశకాలు",               icon: "shield" },
  { key: "HERBICIDES",             en: "Herbicides",                      te: "కలుపు మందులు",                icon: "wheat" },
  { key: "PLANT_GROWTH_PROMOTERS", en: "Plant Growth Promoters",          te: "మొక్కల పెరుగుదల ప్రోత్సాహకాలు",  icon: "trending-up" },
  { key: "BIO_FERTILIZERS",        en: "Bio Fertilizers",                 te: "జీవ ఎరువులు",                  icon: "recycle" },
  { key: "BIO_PESTICIDES",         en: "Bio Pesticides",                  te: "జీవ పురుగుమందులు",             icon: "leaf" },
  { key: "FERTILIZERS",            en: "Fertilizers",                     te: "ఎరువులు",                      icon: "flask-conical" },
  { key: "ORGANIC",                en: "Organic",                         te: "సేంద్రియ ఉత్పత్తులు",            icon: "leaf" },
  { key: "AGRO_TOOLS",             en: "Agro Tools",                      te: "వ్యవసాయ పనిముట్లు",             icon: "wrench" },
  { key: "VET_MEDICINES",          en: "Veterinary Medicines",            te: "పశు వైద్య మందులు",              icon: "syringe" },
  { key: "VET_SUPPLEMENTS",        en: "Veterinary Nutrient Supplements", te: "పశు పోషక సప్లిమెంట్లు",          icon: "pill" },
];

// Old keys that may still be in bookmarks, banners or old links.
const LEGACY_CATEGORY = { PESTICIDES: "INSECTICIDES" };

const getCategory = (key) => CATEGORIES.find((c) => c.key === key);

// "pesticides" / "PESTICIDES" -> "INSECTICIDES" (new key); unknown keys come back upper-cased.
const normalizeCategory = (key) => {
  const k = String(key || "").toUpperCase();
  if (!k) return "";
  return getCategory(k) ? k : (LEGACY_CATEGORY[k] || k);
};

// Name in the visitor's language. Unknown/retired keys fall back to a readable version of the key.
const categoryName = (key) => {
  const c = getCategory(key);
  if (!c) {
    const t = String(key || "").replace(/_/g, " ").toLowerCase();
    return t.charAt(0).toUpperCase() + t.slice(1);
  }
  return localStorage.getItem("lang") === "te" ? c.te : c.en;
};

// Re-labels every element marked data-cat="KEY". i18n.js calls this after a language toggle.
const applyCategoryNames = () => {
  document.querySelectorAll("[data-cat]").forEach((el) => {
    el.textContent = categoryName(el.dataset.cat);
  });
};

// Fills <nav class="nav-tabs" id="nav-tabs"></nav> on any page (index or /pages/).
const renderNavTabs = () => {
  const nav = document.getElementById("nav-tabs");
  if (!nav) return;

  const inPages    = window.location.pathname.includes("/pages/");
  const productsPg = inPages && /products\.html$/.test(window.location.pathname);
  const base       = inPages ? "" : "pages/";
  const home       = inPages ? "../index.html" : "index.html";
  const active     = productsPg ? normalizeCategory(new URLSearchParams(window.location.search).get("category")) : "";

  nav.innerHTML =
    `<a href="${home}" class="nav-tab ${inPages ? "" : "active"}" data-i18n="nav.home">Home</a>` +
    CATEGORIES.map((c) =>
      `<a href="${base}products.html?category=${c.key}" class="nav-tab ${c.key === active ? "active" : ""}" data-cat="${c.key}">${categoryName(c.key)}</a>`
    ).join("");

  if (typeof applyLanguage === "function") applyLanguage();
};

document.addEventListener("DOMContentLoaded", renderNavTabs);
