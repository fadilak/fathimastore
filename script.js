﻿const SHEET_URL = "https://docs.google.com/spreadsheets/d/14Ge3YmAJJBetrULFKkM3JFojZTNApGd-ZnZYZ4EgJIU/export?format=csv";
const phones = ["919846533534", "919846716595"];

let items = [];
let itemIndex = {};
let cart = {};
let currentCategory = "All";
let searchQuery = "";
let selectedWeights = {};
const WEIGHT_STEPS = [50, 100, 200, 250, 300, 350, 500, 750, 1000];
const CACHE_KEY = "fathima-store-items-v1";
const ORDER_HISTORY_KEY = "fathima-store-order-history-v1";
const ORDER_HISTORY_LIMIT = 8;
const CATEGORY_ORDER = [
  "All",
  "Vegetables",
  "Fruits",
  "Dairy & Eggs",
  "Rice & Grains",
  "Pulses & Lentils",
  "Flours & Mixes",
  "Spices & Masalas",
  "Oils & Ghee",
  "Condiments & Sauces",
  "Beverages",
  "Snacks & Biscuits",
  "Spreads & Pickles",
  "Cleaning & Household",
  "Personal Care",
  "Utilities",
  "Others",
  "Favourites"
];
const CATEGORY_ALIASES = {
  "Cleaning & Household": ["cleaniness", "cleaning", "cleanliness", "cleaning & household", "cleaning and household", "household", "household items"],
  Fruits: ["fruit", "fruits"],
  Favourites: ["favourite", "favourites", "favorite", "favorites"],
  Vegetables: ["veg", "vegetable", "vegetables", "veggies", "fresh veg"],
  "Rice & Grains": ["rice", "grain", "grains", "rice and grain", "rice & grain", "rice and grains", "rice & grains", "rice grains"],
  "Pulses & Lentils": ["pulse", "pulses", "lentil", "lentils", "pulses and lentils", "pulses & lentils"],
  "Flours & Mixes": ["flour", "flours", "mix", "mixes", "flour and mixes", "flour & mixes", "flours and mixes", "flours & mixes"],
  "Spices & Masalas": ["spice", "spices", "masala", "masalas", "spices and masalas", "spices & masalas", "spices and masala", "spice and masalas", "spice and masala"],
  "Oils & Ghee": ["oil", "oils", "ghee", "oils and ghee", "oils & ghee", "oil and ghee", "oil & ghee"],
  "Condiments & Sauces": ["condiment", "condiments", "sauce", "sauces", "condiments and sauces", "condiments & sauces"],
  Beverages: ["beverage", "beverages", "drink", "drinks"],
  "Dairy & Eggs": ["dairy", "egg", "eggs", "dairy and eggs", "dairy & eggs", "dairy and egg", "dairy & egg"],
  "Spreads & Pickles": ["spread", "spreads", "pickle", "pickles", "spreads and pickles", "spreads & pickles", "spread and pickles", "spread & pickles"],
  "Snacks & Biscuits": ["snack", "snacks", "biscuit", "biscuits", "snacks and biscuits", "snacks & biscuits", "snack and biscuits", "snack & biscuits"],
  "Personal Care": ["personal care", "personalcare", "care", "toiletries"],
  Utilities: ["utility", "utilities"],
  Others: ["other", "others"]
};
const CATEGORY_ALIAS_LOOKUP = Object.entries(CATEGORY_ALIASES).reduce((lookup, [canonical, aliases]) => {
  aliases.forEach(alias => {
    lookup[alias] = canonical;
  });
  return lookup;
}, {});
const SMART_SEARCH_GROUPS = [
  ["tomato", "thakkali", "thakali", "തക്കാളി"],
  ["onion", "savala", "സവാള", "ഉള്ളി"],
  ["small onion", "shallots", "cheriya ulli", "chuvannulli", "ചെറിയ ഉള്ളി", "ചുവന്നുള്ളി"],
  ["potato", "urulakizhangu", "urula kizhangu", "ഉരുളക്കിഴങ്ങ്"],
  ["ginger", "inchi", "ഇഞ്ചി"],
  ["garlic", "veluthulli", "വെളുത്തുള്ളി"],
  ["green chilli", "pachamulak", "pacha mulaku", "പച്ചമുളക്"],
  ["chilli", "mulak", "മുളക്"],
  ["dried chilli", "vattal mulak", "വറ്റൽ മുളക്"],
  ["curry leaves", "kariveppila", "കറിവേപ്പില"],
  ["coriander leaves", "malliyila", "മല്ലിയില"],
  ["mint", "puthina", "പുതിന"],
  ["beetroot", "beet root", "ബീറ്റ്റൂട്ട്"],
  ["cucumber", "kakkarikka", "കക്കിരിക്ക", "vellarikka", "വെള്ളരിക്ക"],
  ["brinjal", "eggplant", "vazhuthana", "വഴുതന"],
  ["cauliflower", "coliflower", "കോളിഫ്ലവർ"],
  ["ladies finger", "okra", "vendakka", "വെണ്ടക്ക"],
  ["bitter gourd", "pavakka", "പാവയ്ക്ക"],
  ["snake gourd", "padavalam", "പടവലങ്ങ"],
  ["ash gourd", "kumbalanga", "കുമ്പളങ്ങ"],
  ["pumpkin", "mathanga", "മത്തങ്ങ"],
  ["beans", "payar", "പയർ"],
  ["green gram", "cherupayar", "ചെറുപയർ"],
  ["drumstick", "muringakka", "മുരിങ്ങക്ക"],
  ["capsicum", "bell pepper", "kapsikkam", "കാപ്സിക്കം"],
  ["tapioca", "kappa", "കപ്പ"],
  ["banana", "pazham", "ethapazham", "വാഴപ്പഴം"],
  ["raw banana", "nenthrakkaya", "nenthra kaya", "നെന്ത്രക്കായ"],
  ["mango", "maanga", "മാങ്ങ"],
  ["lime", "naranga", "നാരങ്ങ"],
  ["lemon", "cherunaranga", "ചെറുനാരങ്ങ"],
  ["coconut", "thenga", "തേങ്ങ"],
  ["milk", "paal", "പാൽ"],
  ["curd", "thair", "തൈര്"],
  ["condensed milk", "milkmaid", "condensed milk"],
  ["ghee", "nei", "നെയ്"],
  ["rice", "ari", "അരി"],
  ["matta rice", "matta ari", "kuthari", "മട്ട അരി", "കുത്തരി"],
  ["ponni rice", "ponni ari", "പൊന്നി അരി"],
  ["kaima rice", "jeerakasala", "kaima ari", "കൈമ അരി"],
  ["kuruva rice", "kuruva ari", "കുറുവ അരി"],
  ["noorjahan rice", "noorjahan", "നൂർജഹാൻ"],
  ["ragi", "finger millet", "രാഗി"],
  ["rava", "semolina", "sooji", "റവ"],
  ["aval", "flattened rice", "poha", "അവൽ"],
  ["oats", "oatmeal"],
  ["corn flour", "cornflour", "konflour", "കോൺഫ്ലവർ"],
  ["soyabean", "soybean"],
  ["vermicelli", "semiya"],
  ["jaggery", "sharkara", "ശർക്കര"],
  ["sugar", "panchasara", "പഞ്ചസാര"],
  ["salt", "uppu", "ഉപ്പ്"],
  ["turmeric", "manjal", "മഞ്ഞൾ"],
  ["coriander powder", "mallippodi", "മല്ലിപ്പൊടി"],
  ["chilli powder", "mulakupodi", "mulaku podi", "മുളകുപൊടി"],
  ["pepper", "kurumulak", "കുരുമുളക്"],
  ["mustard", "kaduku", "കടുക്"],
  ["cumin", "jeerakam", "ജീരകം"],
  ["fennel", "perum jeerakam", "പെരും ജീരകം"],
  ["asafoetida", "kayam", "perunkayam", "കായം"],
  ["curry masala", "kari masala", "കറി മസാല"],
  ["biriyani masala", "biryani masala", "biriyani masala", "ബിരിയാണി മസാല"],
  ["mandi masala", "manthi masala", "മന്തി മസാല"],
  ["rasam powder", "rasapodi"],
  ["sambar powder", "sambhar powder"],
  ["tea", "chaaya", "ചായ"],
  ["coffee", "kaapi", "കാപ്പി"],
  ["egg", "mutta", "മുട്ട"],
  ["country egg", "naadan mutta", "നാടൻമുട്ട"],
  ["quail egg", "kaada mutta", "കാട മുട്ട"],
  ["oil", "enna", "എണ്ണ"],
  ["coconut oil", "thenga enna", "തേങ്ങാ എണ്ണ"],
  ["gingelly oil", "sesame oil", "nallenna", "നല്ലെണ്ണ"],
  ["mustard oil", "kaduku enna", "കടുക് എണ്ണ"],
  ["sunflower oil", "sunflower enna"],
  ["palm oil"],
  ["toor dal", "thuvara parippu", "തുവര പരിപ്പ്"],
  ["green gram", "cherupayar", "ചെറുപയർ"],
  ["black gram", "uzhunnu", "ഉഴുന്നു"],
  ["masoor dal", "chuvanna parippu", "ചുവന്ന പരിപ്പ്"],
  ["bengal gram", "kadala parippu", "കടല പരിപ്പ്"],
  ["white chickpeas", "vella kadala", "വെള്ള കടല"],
  ["chickpeas", "kadala", "കടല"],
  ["wheat flour", "atta", "gothambu podi", "ഗോതമ്പ് പൊടി"],
  ["rice flour", "aripodi", "അരിപ്പൊടി"],
  ["maida", "all purpose flour", "മൈദ"],
  ["puttu podi", "puttu flour", "പുട്ട് പൊടി"],
  ["idiyappam podi", "pathiri flour", "ഇടിയപ്പം പൊടി"],
  ["appam podi", "appam flour", "അപ്പം പൊടി"],
  ["papadam", "pappadam", "പപ്പടം"],
  ["tomato sauce", "ketchup"],
  ["chilli sauce", "hot sauce"],
  ["soya sauce", "soy sauce"],
  ["bread", "bun", "sweet bun"],
  ["maggi", "maggie", "noodles"],
  ["butter rusk", "rusk"],
  ["toothpaste", "paste"],
  ["toothbrush", "brush"],
  ["soap", "bath soap"],
  ["detergent", "washing powder"],
  ["dish bar", "dishwash"],
  ["fabric conditioner", "comfort"],
  ["mosquito repellent", "good night"],
  ["matchbox", "matchstick"],
  ["candle", "candles"]
];
const SMART_SEARCH_INDEX = SMART_SEARCH_GROUPS.map(group =>
  group.map(term => normalizeSearchValue(term)).filter(Boolean)
);
const WEIGHTED_CATEGORIES = new Set(["vegetables", "rice", "grains", "rice & grains"]);
const WEIGHT_OPTIONS_HTML = WEIGHT_STEPS.map(w => {
  const label = w >= 1000 ? `${w / 1000} kg` : `${w} g`;
  return `<option value="${w}">${label}</option>`;
}).join("");
const BUTTON_PRESS_CLASS = "is-pressed";
const CART_COUNT_PULSE_CLASS = "is-pulsing";
const IMAGE_PRELOAD_LIMIT = 8;
const INTRO_MIN_DURATION = 1200;
const CUSTOMER_NAME_KEY = "fathima-store-customer-name";
const CUSTOMER_PHONE_KEY = "fathima-store-customer-phone";
let audioContext = null;
let toastHideTimer = null;
let orderHistory = [];
let isLoadingProducts = true;
const preloadedImageSources = new Set();
const introStartedAt = Date.now();

function makeItemId(name) {
  return String(name || "")
    .trim()
    .toLowerCase()
    .replace(/\s+/g, " ");
}

hydrateFromCache();
hydrateOrderHistory();
renderProducts();
fetch(SHEET_URL)
  .then(res => res.text())
  .then(csv => {
    const parsed = parseItemsFromCsv(csv);
    isLoadingProducts = false;
    if (!parsed.length) {
      renderProducts();
      hideAppIntro();
      return;
    }
    applyItems(parsed);
    saveCache(parsed);
    hideAppIntro();
  })
  .catch(() => {
    isLoadingProducts = false;
    if (!items.length) {
      showLoadError();
    }
    renderProducts();
    hideAppIntro();
  });

function parseItemsFromCsv(csv) {
  const rows = parseCSV(csv).slice(1);
  const parsed = [];
  rows.forEach(row => {
    if (!row || row.length === 0) return;
    const [nameRaw, categoryRaw, price, imageRaw, active, unitTypeRaw] = row;

    const name = String(nameRaw || "").trim();
    if (!name) return;

    const category = normalizeCategory(categoryRaw);
    const image = normalizeDriveUrl(String(imageRaw || "").trim().replace(/^"+|"+$/g, ""));
    const id = makeItemId(name);
    const availableValue = String(active || "").trim().toLowerCase();
    const available = availableValue === "yes" || availableValue === "y";
    const unitType = String(unitTypeRaw || "").trim().toLowerCase();

    parsed.push({ id, name, category, price, image, available, unitType });
  });
  return parsed;
}

function applyItems(list) {
  items = list.slice();
  itemIndex = {};
  items.forEach(item => {
    if (!itemIndex[item.id]) {
      itemIndex[item.id] = item;
    }
  });
  // Drop cart entries that are now unavailable in the latest sheet data.
  Object.keys(cart).forEach(id => {
    if (!itemIndex[id] || itemIndex[id].available === false) {
      delete cart[id];
    }
  });
  renderCategories();
  renderProducts();
  renderOrderHistory();
  warmImageCache(items);
}

function saveCache(list) {
  try {
    localStorage.setItem(CACHE_KEY, JSON.stringify({
      ts: Date.now(),
      items: list
    }));
  } catch (err) {
    // ignore cache errors
  }
}

function hydrateFromCache() {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    if (!raw) return;
    const cached = JSON.parse(raw);
    if (!cached || !Array.isArray(cached.items)) return;
    applyItems(cached.items);
  } catch (err) {
    // ignore cache errors
  }
}

function hydrateOrderHistory() {
  try {
    const raw = localStorage.getItem(ORDER_HISTORY_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        orderHistory = parsed;
      }
    }
  } catch (err) {
    orderHistory = [];
  }
  renderOrderHistory();
}

function saveOrderHistory() {
  try {
    localStorage.setItem(ORDER_HISTORY_KEY, JSON.stringify(orderHistory));
  } catch (err) {
    // ignore history save errors
  }
}

function hideAppIntro() {
  const intro = document.getElementById("appIntro");
  if (!intro || intro.classList.contains("is-hidden")) return;
  const elapsed = Date.now() - introStartedAt;
  const remaining = Math.max(0, INTRO_MIN_DURATION - elapsed);
  window.setTimeout(() => {
    intro.classList.add("is-hidden");
    document.body.classList.remove("intro-active");
  }, remaining);
}

function renderProductSkeletons() {
  const container = document.getElementById("products");
  if (!container) return;
  container.innerHTML = "";
  for (let i = 0; i < 6; i += 1) {
    const card = document.createElement("div");
    card.className = "card skeleton";
    card.innerHTML = `
      <div class="skeleton-block skeleton-image"></div>
      <div class="skeleton-block skeleton-title"></div>
      <div class="skeleton-block skeleton-price"></div>
      <div class="skeleton-block skeleton-qty"></div>
    `;
    container.appendChild(card);
  }
}

function showLoadError() {
  const empty = document.getElementById("emptyState");
  if (empty) {
    empty.style.display = "block";
    empty.innerHTML = "<h3>Unable to load items</h3><p>Please check your connection and refresh.</p>";
  }
}

function parseCSV(text) {
  const rows = [];
  let row = [];
  let cell = "";
  let inQuotes = false;

  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    const next = text[i + 1];

    if (ch === '"') {
      if (inQuotes && next === '"') {
        cell += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
      continue;
    }

    if (ch === ',' && !inQuotes) {
      row.push(cell);
      cell = "";
      continue;
    }

    if ((ch === '\n' || ch === '\r') && !inQuotes) {
      if (ch === '\r' && next === '\n') i++;
      row.push(cell);
      rows.push(row);
      row = [];
      cell = "";
      continue;
    }

    cell += ch;
  }

  if (cell.length || row.length) {
    row.push(cell);
    rows.push(row);
  }

  return rows;
}

function normalizeDriveUrl(url) {
  if (!url) return "";
  const trimmed = url.trim();
  const idMatch =
    trimmed.match(/[?&]id=([^&]+)/) ||
    trimmed.match(/\/d\/([^/]+)/) ||
    trimmed.match(/\/file\/d\/([^/]+)/);
  if (!idMatch) return trimmed;
  const id = idMatch[1];
  return `https://lh3.googleusercontent.com/d/${id}`;
}

function applyWhiteBgToProductImage(imgEl, src) {
  if (!imgEl) return;
  if (!src) {
    setProductImageMissing(imgEl);
    return;
  }
  imgEl.dataset.source = src;
  imgEl.src = src;
}

function setProductImageMissing(imgEl) {
  const frame = imgEl?.closest(".image-frame");
  if (!frame) return;
  frame.classList.add("is-missing");
}

function warmImageCache(list) {
  list
    .map(item => item?.image)
    .filter(Boolean)
    .filter((src, index, arr) => arr.indexOf(src) === index)
    .slice(0, IMAGE_PRELOAD_LIMIT)
    .forEach((src) => {
      if (preloadedImageSources.has(src)) return;
      preloadedImageSources.add(src);
      const image = new Image();
      image.decoding = "async";
      image.fetchPriority = "high";
      image.src = src;
    });
}

function normalizeCategory(name) {
  const raw = String(name || "").trim();
  const lower = raw.toLowerCase();
  return CATEGORY_ALIAS_LOOKUP[lower] || raw;
}

function normalizeSearchValue(value) {
  return String(value || "")
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s]/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function stripSearchPackaging(value) {
  return normalizeSearchValue(value)
    .replace(/\b\d+(?:\.\d+)?\s*(kg|g|gm|gram|grams|ml|l|ltr|litre|litres|packet|packets)\b/gu, " ")
    .replace(/\b(s|m|l|small|medium|large)\b/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function getSmartAliasesForItem(item) {
  const baseText = normalizeSearchValue(`${item?.name || ""} ${item?.category || ""}`);
  if (!baseText) return [];

  const aliases = new Set();
  const strippedName = stripSearchPackaging(item?.name || "");
  if (strippedName && strippedName !== baseText) {
    aliases.add(strippedName);
  }

  SMART_SEARCH_INDEX.forEach(group => {
    const matchesGroup = group.some(term =>
      term && (
        baseText.includes(term) ||
        term.includes(baseText) ||
        (strippedName && (strippedName.includes(term) || term.includes(strippedName)))
      )
    );
    if (!matchesGroup) return;
    group.forEach(term => aliases.add(term));
  });

  return [...aliases];
}

function matchesSmartSearch(item, query) {
  const normalizedQuery = normalizeSearchValue(query);
  if (!normalizedQuery) return true;

  const haystack = normalizeSearchValue(`${item?.name || ""} ${item?.category || ""}`);
  if (haystack.includes(normalizedQuery)) return true;
  const strippedName = stripSearchPackaging(item?.name || "");
  if (strippedName && strippedName.includes(normalizedQuery)) return true;

  return getSmartAliasesForItem(item).some(alias =>
    alias.includes(normalizedQuery) || normalizedQuery.includes(alias)
  );
}

function isWeightedCategory(category) {
  const cat = String(category || "").toLowerCase();
  return WEIGHTED_CATEGORIES.has(cat);
}

function usesWeightMode(item) {
  const unitType = String(item?.unitType || "").toLowerCase();
  if (unitType === "weight") return true;
  if (unitType === "unit") return false;
  return isWeightedCategory(item?.category);
}

function renderCategories() {
  const unique = [...new Set(items.map(i => i.category).filter(Boolean))];
  const extra = unique.filter(c => !CATEGORY_ORDER.includes(c));
  const cats = [...CATEGORY_ORDER, ...extra];
  const nav = document.getElementById("categories");
  nav.innerHTML = "";
  cats.forEach(c => {
    const b = document.createElement("button");
    b.textContent = c;
    b.className = c === currentCategory ? "active" : "";
    b.onclick = () => { currentCategory = c; renderCategories(); renderProducts(); };
    nav.appendChild(b);
  });
}

function renderProducts() {
  const p = document.getElementById("products");
  const empty = document.getElementById("emptyState");
  if (isLoadingProducts && !items.length) {
    if (empty) {
      empty.style.display = "none";
    }
    renderProductSkeletons();
    updateSummary();
    return;
  }
  p.innerHTML = "";

  const filtered = items.filter(i => {
    const matchesCategory = currentCategory === "All" || i.category === currentCategory;
    const matchesSearch = matchesSmartSearch(i, searchQuery);
    return matchesCategory && matchesSearch;
  });
  const visible = currentCategory === "All"
    ? Array.from(new Map(filtered.map(i => [i.name.toLowerCase(), i])).values())
    : filtered;

  visible.forEach((i, index) => {
    const div = document.createElement("div");
    const available = i.available !== false;
    div.className = available ? "card" : "card unavailable";
    const weighted = usesWeightMode(i);
    const selectedWeight = selectedWeights[i.id] || 1000;
    const shouldPrioritizeImage = index < 4;

    div.innerHTML = `
      <div class="image-frame${i.image ? "" : " is-missing"}">
        <img src="${i.image || ""}" alt="${i.name}" loading="${shouldPrioritizeImage ? "eager" : "lazy"}" decoding="async" fetchpriority="${shouldPrioritizeImage ? "high" : "auto"}">
        <div class="image-placeholder">Image not available</div>
      </div>
      ${available ? "" : "<span class=\"availability-badge\">Not Available</span>"}
      <h3>${i.name}</h3>
      ${i.price ? `<div class="price">₹${i.price}${weighted ? " / kg" : ""}</div>` : ""}
      ${weighted ? `
        <div class="weight">
          <label>Add weight</label>
          <select class="weight-select" data-id="${i.id}" ${available ? "" : "disabled"}>
            ${WEIGHT_OPTIONS_HTML}
          </select>
        </div>
      ` : ""}
      <div class="qty">
        <button class="qty-btn qty-btn-minus" type="button" data-id="${i.id}" data-delta="-1" ${available ? "" : "disabled"}>−</button>
        <span>${getCartDisplayQty(i)}</span>
        <button class="qty-btn qty-btn-plus" type="button" data-id="${i.id}" data-delta="1" ${available ? "" : "disabled"}>+</button>
      </div>
    `;
    p.appendChild(div);
    const imageEl = div.querySelector("img");
    if (imageEl) {
      imageEl.onerror = () => {
        setProductImageMissing(imageEl);
      };
      applyWhiteBgToProductImage(imageEl, i.image);
    }
    if (weighted && available) {
      const select = div.querySelector(".weight-select");
      if (select) {
        select.value = String(selectedWeight);
        select.onchange = () => {
          const grams = parseInt(select.value, 10);
          if (Number.isFinite(grams)) {
            selectedWeights[i.id] = grams;
            addWeight(i.id, grams);
          }
        };
      }
    }
  });

  if (empty) {
    empty.style.display = filtered.length ? "none" : "block";
    if (!filtered.length && items.length) {
      empty.innerHTML = "<h3>No items found</h3><p>Try a different category or search term.</p>";
    }
  }
  updateSummary();
}

function formatWeight(grams) {
  if (!grams || grams <= 0) return "0";
  if (grams % 1000 === 0) return `${grams / 1000}kg`;
  if (grams > 1000) {
    const kg = grams / 1000;
    const rounded = Math.round(kg * 100) / 100;
    return `${rounded}kg`;
  }
  return `${grams}g`;
}

function getCartDisplayQty(item) {
  if (!item) return "0";
  if (usesWeightMode(item)) {
    const grams = cart[item.id]?.grams || 0;
    return formatWeight(grams);
  }
  return String(cart[item.id]?.qty || 0);
}

function parseItemPrice(value) {
  return parseFloat(String(value || "0").replace(/[^\d.]/g, "")) || 0;
}

function getCartMeta(entry) {
  const item = itemIndex[entry.id];
  if (!item) return null;
  const weighted = usesWeightMode(item);
  const grams = entry.grams || 0;
  const qty = entry.qty || 0;
  const unitPrice = parseItemPrice(item.price);
  const lineTotal = weighted ? unitPrice * (grams / 1000) : unitPrice * qty;
  return { item, weighted, grams, qty, lineTotal };
}

function addWeight(id, grams) {
  const item = itemIndex[id];
  if (!item) return;
  if (item.available === false) return;
  if (!usesWeightMode(item)) return;
  const step = grams || selectedWeights[id] || 1000;
  const current = cart[id]?.grams || 0;
  const next = Math.max(0, current + step);
  cart[id] = { id, name: item.name, grams: next };
  renderProducts();
}


function changeQty(id, delta) {
  const item = itemIndex[id];
  if (!item) return;
  if (item.available === false) return;
  const weighted = usesWeightMode(item);
  if (weighted) {
    const step = selectedWeights[id] || 1000;
    const current = cart[id]?.grams || 0;
    const next = Math.max(0, current + delta * step);
    if (next === 0) {
      delete cart[id];
    } else {
      cart[id] = { id, name: item.name, grams: next };
    }
  } else {
    const current = cart[id]?.qty || 0;
    const next = Math.max(0, current + delta);
    if (next === 0) {
      delete cart[id];
    } else {
      cart[id] = { id, name: item.name, qty: next };
    }
  }
  renderProducts();
}

function getAudioContext() {
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx) return null;
  if (!audioContext) {
    audioContext = new AudioCtx();
  }
  if (audioContext.state === "suspended") {
    audioContext.resume().catch(() => {});
  }
  return audioContext;
}

function playAddToCartSound() {
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const oscillator = ctx.createOscillator();
  const gainNode = ctx.createGain();
  const filter = ctx.createBiquadFilter();

  oscillator.type = "sine";
  oscillator.frequency.setValueAtTime(560, now);
  oscillator.frequency.exponentialRampToValueAtTime(720, now + 0.04);

  filter.type = "lowpass";
  filter.frequency.setValueAtTime(1600, now);

  gainNode.gain.setValueAtTime(0.0001, now);
  gainNode.gain.exponentialRampToValueAtTime(0.07, now + 0.01);
  gainNode.gain.exponentialRampToValueAtTime(0.0001, now + 0.09);

  oscillator.connect(filter);
  filter.connect(gainNode);
  gainNode.connect(ctx.destination);

  oscillator.start(now);
  oscillator.stop(now + 0.1);
}

function animateAddButton(button) {
  if (!button) return;
  button.classList.remove(BUTTON_PRESS_CLASS);
  void button.offsetWidth;
  button.classList.add(BUTTON_PRESS_CLASS);
  window.setTimeout(() => {
    button.classList.remove(BUTTON_PRESS_CLASS);
  }, 150);
}

function triggerAddToCartFeedback(button) {
  animateAddButton(button);
  playAddToCartSound();
  if (navigator.vibrate) {
    navigator.vibrate(20);
  }
}

function pulseCartCount() {
  const countEl = document.getElementById("summaryText");
  if (!countEl) return;
  countEl.classList.remove(CART_COUNT_PULSE_CLASS);
  void countEl.offsetWidth;
  countEl.classList.add(CART_COUNT_PULSE_CLASS);
}

function showCartToast(message = "Added to cart", variant = "") {
  const toast = document.getElementById("cartToast");
  if (!toast) return;

  if (toastHideTimer) {
    window.clearTimeout(toastHideTimer);
  }

  toast.textContent = message;
  toast.classList.remove("show");
  toast.classList.remove("success");
  if (variant) {
    toast.classList.add(variant);
  }
  void toast.offsetWidth;
  toast.classList.add("show");

  toastHideTimer = window.setTimeout(() => {
    toast.classList.remove("show");
  }, 1700);
}

function animateImageToCart(button) {
  if (!button) return;

  const card = button.closest(".card");
  const image = card?.querySelector("img");
  const cartTarget = document.querySelector(".order-summary");
  if (!image || !cartTarget) return;

  const imageRect = image.getBoundingClientRect();
  const targetRect = cartTarget.getBoundingClientRect();
  if (!imageRect.width || !imageRect.height) return;

  const clone = image.cloneNode(true);
  clone.className = "flying-cart-image";
  clone.setAttribute("aria-hidden", "true");
  clone.style.left = `${imageRect.left}px`;
  clone.style.top = `${imageRect.top}px`;
  clone.style.width = `${imageRect.width}px`;
  clone.style.height = `${imageRect.height}px`;
  clone.style.opacity = "0.95";
  clone.style.transform = "translate3d(0, 0, 0) scale(1)";
  document.body.appendChild(clone);

  const targetX = targetRect.left + (targetRect.width / 2) - (imageRect.left + imageRect.width / 2);
  const targetY = targetRect.top + (targetRect.height / 2) - (imageRect.top + imageRect.height / 2);

  requestAnimationFrame(() => {
    clone.style.transform = `translate3d(${targetX}px, ${targetY}px, 0) scale(0.42)`;
    clone.style.opacity = "0.18";
  });

  const removeClone = () => {
    clone.removeEventListener("transitionend", removeClone);
    if (clone.isConnected) {
      clone.remove();
    }
  };

  clone.addEventListener("transitionend", removeClone);
  window.setTimeout(removeClone, 520);
}

function updateSummary() {
  let totalItems = 0;
  let totalPrice = 0;
  Object.values(cart).forEach(entry => {
    const meta = getCartMeta(entry);
    if (!meta) return;
    const hasQty = meta.weighted ? meta.grams > 0 : meta.qty > 0;
    if (hasQty) totalItems += 1;
    totalPrice += meta.lineTotal;
  });
  const summary = document.getElementById("summaryText");
  summary.textContent = `${totalItems} items · ₹${Math.round(totalPrice)}`;
  const cartCountBadge = document.getElementById("cartCountBadge");
  if (cartCountBadge) {
    cartCountBadge.textContent = String(totalItems);
  }
  const clearBtn = document.getElementById("clearCartBtn");
  if (clearBtn) {
    clearBtn.style.display = totalItems > 0 ? "inline-flex" : "none";
  }
}

document.getElementById("searchInput").addEventListener("input", (e) => {
  searchQuery = e.target.value;
  renderProducts();
});

document.getElementById("products").addEventListener("click", (event) => {
  const button = event.target.closest(".qty-btn");
  if (!button || button.disabled) return;

  const id = button.getAttribute("data-id");
  const delta = parseInt(button.getAttribute("data-delta") || "0", 10);
  if (!id || !delta) return;

  if (delta > 0) {
    triggerAddToCartFeedback(button);
    animateImageToCart(button);
  }

  changeQty(id, delta);

  if (delta > 0) {
    pulseCartCount();
    showCartToast();
  }
});

document.getElementById("orderHistoryList").addEventListener("click", (event) => {
  const button = event.target.closest(".history-reorder");
  if (!button) return;
  const orderId = button.getAttribute("data-order-id");
  if (!orderId) return;
  reorderFromHistory(orderId);
});

document.getElementById("supportActions")?.addEventListener("click", (event) => {
  const button = event.target.closest(".support-action");
  if (!button) return;
  const type = button.getAttribute("data-support-type") || "help";
  openSupportMessage(type);
});

function buildOrderLines() {
  const lines = [];
  Object.values(cart).forEach(entry => {
    const meta = getCartMeta(entry);
    if (!meta) return;
    if (meta.weighted && meta.grams > 0) {
      lines.push(`• ${meta.item.name} ${formatWeight(meta.grams)}`);
      return;
    }
    if (!meta.weighted && meta.qty > 0) {
      lines.push(`• ${meta.item.name} x${meta.qty}`);
    }
  });
  return lines;
}

function computeTotalPrice() {
  let totalPrice = 0;
  Object.values(cart).forEach(entry => {
    const meta = getCartMeta(entry);
    if (!meta) return;
    totalPrice += meta.lineTotal;
  });
  return Math.round(totalPrice);
}

function buildOrderSnapshot() {
  const snapshot = [];
  Object.values(cart).forEach(entry => {
    const meta = getCartMeta(entry);
    if (!meta) return;
    if (meta.weighted && meta.grams > 0) {
      snapshot.push({
        id: meta.item.id,
        name: meta.item.name,
        category: meta.item.category,
        weighted: true,
        grams: meta.grams,
        qty: 0
      });
      return;
    }
    if (!meta.weighted && meta.qty > 0) {
      snapshot.push({
        id: meta.item.id,
        name: meta.item.name,
        category: meta.item.category,
        weighted: false,
        grams: 0,
        qty: meta.qty
      });
    }
  });
  return snapshot;
}

function saveCurrentOrder() {
  const snapshot = buildOrderSnapshot();
  if (!snapshot.length) return;

  const order = {
    id: `order-${Date.now()}`,
    createdAt: new Date().toISOString(),
    totalPrice: computeTotalPrice(),
    items: snapshot
  };

  orderHistory = [order, ...orderHistory].slice(0, ORDER_HISTORY_LIMIT);
  saveOrderHistory();
  renderOrderHistory();
}

function formatOrderDate(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Recent order";
  return date.toLocaleString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit"
  });
}

function formatOrderHistoryItem(entry) {
  if (!entry) return "";
  if (entry.weighted) {
    return `${entry.name} - ${formatWeight(entry.grams || 0)}`;
  }
  return `${entry.name} x${entry.qty || 0}`;
}

function renderOrderHistory() {
  const list = document.getElementById("orderHistoryList");
  const empty = document.getElementById("orderHistoryEmpty");
  if (!list || !empty) return;

  list.innerHTML = "";
  empty.style.display = orderHistory.length ? "none" : "block";

  orderHistory.forEach(order => {
    const card = document.createElement("article");
    card.className = "history-card";
    const itemsMarkup = (order.items || [])
      .slice(0, 3)
      .map(entry => `<div class="history-item">${formatOrderHistoryItem(entry)}</div>`)
      .join("");
    const extraCount = Math.max(0, (order.items || []).length - 3);

    card.innerHTML = `
      <div class="history-card-header">
        <div class="history-date">${formatOrderDate(order.createdAt)}</div>
        <div class="history-total">₹${Math.round(order.totalPrice || 0)}</div>
      </div>
      <div class="history-items">
        ${itemsMarkup || "<div class=\"history-item\">No items saved</div>"}
        ${extraCount ? `<div class="history-item">+${extraCount} more item${extraCount > 1 ? "s" : ""}</div>` : ""}
      </div>
      <div class="history-actions">
        <button class="history-reorder" type="button" data-order-id="${order.id}">Reorder</button>
      </div>
    `;
    list.appendChild(card);
  });
}

function reorderFromHistory(orderId) {
  const order = orderHistory.find(entry => entry.id === orderId);
  if (!order || !Array.isArray(order.items)) return;

  const nextCart = {};
  const nextWeights = { ...selectedWeights };
  let restoredCount = 0;

  order.items.forEach(entry => {
    const item = itemIndex[entry.id];
    if (!item || item.available === false) return;

    if (entry.weighted && entry.grams > 0) {
      nextCart[entry.id] = { id: entry.id, name: item.name, grams: entry.grams };
      nextWeights[entry.id] = entry.grams >= 50 ? entry.grams : 1000;
      restoredCount += 1;
      return;
    }

    if (!entry.weighted && entry.qty > 0) {
      nextCart[entry.id] = { id: entry.id, name: item.name, qty: entry.qty };
      restoredCount += 1;
    }
  });

  if (!restoredCount) {
    showCartToast("Items unavailable");
    return;
  }

  cart = nextCart;
  selectedWeights = nextWeights;
  renderProducts();
  pulseCartCount();
  showCartToast("Cart refilled", "success");
}

function buildOrderMessage() {
  let msg = "Hello Fathima Store 👋\n\nMy Order:\n";
  const lines = buildOrderLines();
  lines.forEach(line => { msg += `${line}\n`; });
  const total = computeTotalPrice();
  msg += `\nTotal: ₹${total}\n`;
  const preferredTime = document.getElementById("preferredTime")?.value || "Anytime";
  msg += `Preferred Time: ${preferredTime}\n`;
  const note = document.getElementById("orderNote").value.trim();
  if (note) {
    msg += `Note: ${note}\n`;
  }
  return msg;
}

function buildSupportMessage(type) {
  if (type === "suggest") {
    return "Hello Fathima Store 👋\n\nI want to suggest this item:\n\nItem name:\nDetails:";
  }

  if (type === "missing") {
    return "Hello Fathima Store 👋\n\nI could not find this item in the app:\n\nItem name:\nExtra details:";
  }

  return "Hello Fathima Store 👋\n\nI need help with:\n\n";
}

function openSupportMessage(type) {
  const primaryPhone = phones[0];
  if (!primaryPhone) return;
  const url = `https://wa.me/${primaryPhone}?text=${encodeURIComponent(buildSupportMessage(type))}`;
  window.open(url, "_blank");
}

function getCustomerName() {
  // Reuse the saved name on this browser/device until site data is cleared.
  var savedName = localStorage.getItem(CUSTOMER_NAME_KEY);
  if (savedName) {
    return savedName;
  }

  // Ask only when the user is placing the first order.
  while (true) {
    var enteredName = window.prompt("Please enter your name:");

    if (enteredName === null) {
      return null;
    }

    enteredName = enteredName.trim();
    if (!enteredName) {
      alert("Name is required to place your order.");
      continue;
    }

    localStorage.setItem(CUSTOMER_NAME_KEY, enteredName);
    return enteredName;
  }
}

function sanitizePhoneNumber(value) {
  return String(value || "").replace(/\D/g, "");
}

function getCustomerPhone() {
  var savedPhone = sanitizePhoneNumber(localStorage.getItem(CUSTOMER_PHONE_KEY));
  if (savedPhone.length >= 10) {
    return savedPhone;
  }

  while (true) {
    var enteredPhone = window.prompt("Please enter your WhatsApp number:");

    if (enteredPhone === null) {
      return null;
    }

    enteredPhone = sanitizePhoneNumber(enteredPhone);
    if (enteredPhone.length < 10) {
      alert("A valid WhatsApp number is required to place your order.");
      continue;
    }

    localStorage.setItem(CUSTOMER_PHONE_KEY, enteredPhone);
    return enteredPhone;
  }
}

function renderOrderPreview() {
  const list = document.getElementById("orderPreviewList");
  list.innerHTML = "";
  const entries = Object.values(cart);
  if (!entries.length) {
    list.innerHTML = "<div class=\"preview-empty\">Your cart is empty.</div>";
  } else {
    entries.forEach(entry => {
      const meta = getCartMeta(entry);
      if (!meta) return;
      const div = document.createElement("div");
      div.className = "preview-item";
      const qtyText = meta.weighted
        ? formatWeight(meta.grams)
        : `x${meta.qty}`;
      div.innerHTML = `
        <div class="preview-row">
          <span class="preview-name">${meta.item.name}</span>
          <span class="preview-qty">${qtyText}</span>
        </div>
        <div class="preview-controls">
          <button class="preview-remove" data-id="${meta.item.id}">Remove</button>
        </div>
      `;
      list.appendChild(div);
    });
    list.querySelectorAll(".preview-remove").forEach(btn => {
      btn.onclick = () => {
        const id = btn.getAttribute("data-id");
        if (!id) return;
        removeFromCart(id);
        renderOrderPreview();
      };
    });
  }
  const totalEl = document.getElementById("orderPreviewTotal");
  totalEl.textContent = `₹${computeTotalPrice()}`;
}

function openOrderModal() {
  renderOrderPreview();
  setOrderModalState(true);
}

function closeOrderModal() {
  setOrderModalState(false);
}

function setOrderModalState(isOpen) {
  const modal = document.getElementById("orderModal");
  modal.classList.toggle("open", isOpen);
  modal.setAttribute("aria-hidden", isOpen ? "false" : "true");
}

function setInfoModalState(isOpen) {
  const modal = document.getElementById("infoModal");
  if (!modal) return;
  modal.classList.toggle("open", isOpen);
  modal.setAttribute("aria-hidden", isOpen ? "false" : "true");
}

function openInfoModal() {
  setInfoModalState(true);
}

function closeInfoModal() {
  setInfoModalState(false);
}

document.getElementById("orderBtn").onclick = () => {
  openOrderModal();
};

document.getElementById("orderConfirm").onclick = () => {
  const msg = buildOrderMessage();
  const orderLines = buildOrderLines();
  const total = computeTotalPrice();
  const customerName = getCustomerName();
  if (!customerName) {
    return;
  }
  const customerPhone = getCustomerPhone();
  if (!customerPhone) {
    return;
  }
  saveCurrentOrder();
  closeOrderModal();
  placeOrder({
    customer: customerName,
    phone: customerPhone,
    items: orderLines.join(", "),
    total: `₹${total}`,
    whatsappMessage: msg
  });
};

document.getElementById("orderCancel").onclick = closeOrderModal;
document.getElementById("orderModalClose").onclick = closeOrderModal;
document.getElementById("orderModalBackdrop").onclick = closeOrderModal;
document.getElementById("infoBtn").onclick = openInfoModal;
document.getElementById("infoModalClose").onclick = closeInfoModal;
document.getElementById("infoModalBackdrop").onclick = closeInfoModal;

document.addEventListener("keydown", (event) => {
  if (event.key !== "Escape") return;
  closeOrderModal();
  closeInfoModal();
});

document.getElementById("clearCartBtn").onclick = () => {
  if (!confirm("Clear the entire cart?")) return;
  cart = {};
  selectedWeights = {};
  renderProducts();
};

function removeFromCart(id) {
  if (cart[id]) {
    delete cart[id];
  }
  renderProducts();
}

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./service-worker.js").catch(() => {
      // ignore registration errors
    });
  });
}

window.addEventListener("load", hideAppIntro);

function placeOrder(orderData) {
  // Google Apps Script Web App URL for saving orders to Google Sheets
  var sheetUrl = "https://script.google.com/macros/s/AKfycbzlo-OV9lxclOYb7mcGEWTiKAEzGuie4pfnrdq92zVVcX9R1YgqOmi94t8rtaJ-6lzZ/exec";

  // WhatsApp number for sending the order message
  var phoneNumber = "919846533534";

  // Use the app's current WhatsApp text format when provided
  var message = orderData.whatsappMessage ||
    ("New Order:\n" +
      orderData.items + "\n" +
      "Total: " + orderData.total);

  // Prepare the order data for Google Sheets
  var sheetData = {
    customer: orderData.customer,
    phone: orderData.phone,
    items: orderData.items,
    total: orderData.total
  };

  // Send the order to Google Sheets using a simple request
  // This avoids Apps Script CORS preflight issues
  fetch(sheetUrl, {
    method: "POST",
    mode: "no-cors",
    headers: {
      "Content-Type": "text/plain"
    },
    body: JSON.stringify(sheetData)
  }).catch(function (error) {
    // Keep going even if the sheet request fails
    console.log("Sheet send failed:", error);
  });

  // Try opening WhatsApp separately so it still works even if sheet sending fails
  try {
    var whatsappUrl =
      "https://wa.me/" +
      phoneNumber +
      "?text=" +
      encodeURIComponent(message);

    window.open(whatsappUrl, "_blank");
  } catch (error) {
    // Keep going even if WhatsApp opening fails
    console.log("WhatsApp open failed:", error);
  }

}

