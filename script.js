/* =========================================================================
   PixelVault — script.js
   Vanilla JS only. No frameworks, no backend.

   Table of contents:
     1.  Data: categories + sample image library
     2.  App state
     3.  Storage helpers (localStorage, namespaced)
     4.  Generic utilities (debounce, toast, ripple, formatters)
     5.  Theme engine
     6.  Category filters + rendering helpers
     7.  Gallery rendering (cards, skeletons, masonry, lazy load)
     8.  Search & filter logic
     9.  Favorites
     10. Stats / hero counters (animated)
     11. Image of the Day
     12. Lightbox (nav, zoom, rotate, fullscreen, details, palette, magnifier)
     13. Slideshow
     14. Upload (drag & drop, browse, preview, validation)
     15. Download
     16. Share
     17. Settings panel
     18. Recently viewed / downloaded
     19. Infinite scroll / load more
     20. Context menu
     21. Keyboard shortcuts
     22. Scroll-to-top & FAB
     23. Init / bootstrap
   ========================================================================= */

(function () {
  "use strict";

  /* =====================================================================
     1. DATA — categories + sample image library
     ===================================================================== */

  // Metadata for every category: display label + icon + order.
  const CATEGORY_META = {
    nature: { label: "Nature", icon: "fa-leaf" },
    animals: { label: "Animals", icon: "fa-paw" },
    technology: { label: "Technology", icon: "fa-microchip" },
    food: { label: "Food", icon: "fa-utensils" },
    travel: { label: "Travel", icon: "fa-plane" },
    architecture: { label: "Architecture", icon: "fa-building" },
    space: { label: "Space", icon: "fa-rocket" },
    abstract: { label: "Abstract", icon: "fa-shapes" },
    uploads: { label: "My Uploads", icon: "fa-cloud-arrow-up" },
  };
  const CATEGORY_ORDER = ["nature", "animals", "technology", "food", "travel", "architecture", "space", "abstract", "uploads"];

  const PHOTOGRAPHERS = ["Aria Kessler", "Mateo Silva", "Priya Nandan", "Lucas Bergman", "Sofia Mensah", "Noah Takahashi", "Elena Frost", "Diego Ramos"];

  // Raw definitions for the built-in sample library (32 images, 4 per category).
  const RAW_SAMPLES = [
    // Nature
    ["Misty Mountain Dawn", "nature", "nature-01", "Sunrise light breaking through low cloud over a ridge of forested peaks.", ["mountains", "fog", "sunrise"]],
    ["Emerald Rainforest Canopy", "nature", "nature-02", "A dense, dew-covered canopy seen from above after early morning rain.", ["forest", "green", "canopy"]],
    ["Golden Wheat Fields", "nature", "nature-03", "Rolling fields of ripe wheat catching the last light of a summer evening.", ["fields", "harvest", "gold"]],
    ["Crystal Alpine Lake", "nature", "nature-04", "A still glacial lake mirroring snow-capped peaks at first light.", ["lake", "mountains", "reflection"]],
    // Animals
    ["Arctic Fox in Snow", "animals", "animals-01", "An arctic fox pausing mid-stride across a fresh snowfield.", ["wildlife", "snow", "fox"]],
    ["Majestic Lion Portrait", "animals", "animals-02", "A close portrait of a lion mid-savanna, mane lit by low sun.", ["wildlife", "africa", "portrait"]],
    ["Hummingbird in Flight", "animals", "animals-03", "A hummingbird frozen mid-hover beside a bright tropical bloom.", ["birds", "macro", "flight"]],
    ["Red Panda Resting", "animals", "animals-04", "A red panda curled on a mossy branch in dappled forest light.", ["wildlife", "forest", "cute"]],
    // Technology
    ["Circuit Board Macro", "technology", "tech-01", "Extreme macro of gold traces and components on a green PCB.", ["electronics", "macro", "circuit"]],
    ["Futuristic Server Room", "technology", "tech-02", "Rows of server racks lit by cool blue and magenta ambient light.", ["servers", "datacenter", "blue"]],
    ["Robotic Arm Assembly", "technology", "tech-03", "An industrial robotic arm mid-motion on a modern assembly line.", ["robotics", "factory", "automation"]],
    ["Neon Motherboard", "technology", "tech-04", "A motherboard lit dramatically with magenta and cyan neon gels.", ["hardware", "neon", "computing"]],
    // Food
    ["Rustic Sourdough Loaf", "food", "food-01", "A freshly baked sourdough loaf, crust split open on a linen cloth.", ["bread", "bakery", "rustic"]],
    ["Fresh Berry Tart", "food", "food-02", "A glazed tart topped with mixed berries on a marble counter.", ["dessert", "berries", "bakery"]],
    ["Steaming Ramen Bowl", "food", "food-03", "A bowl of ramen with rising steam, soft-boiled egg and scallions.", ["ramen", "noodles", "japanese"]],
    ["Citrus Salad Plate", "food", "food-04", "A bright citrus and herb salad plated on stoneware.", ["salad", "citrus", "healthy"]],
    // Travel
    ["Venice Canal at Sunset", "travel", "travel-01", "Gondolas resting on a quiet canal as the sky turns amber.", ["venice", "canal", "sunset"]],
    ["Desert Caravan Trail", "travel", "travel-02", "A line of camels crossing rippled dunes at golden hour.", ["desert", "dunes", "caravan"]],
    ["Santorini Blue Domes", "travel", "travel-03", "Whitewashed buildings and blue domes overlooking the caldera.", ["greece", "santorini", "domes"]],
    ["Tokyo Night Crossing", "travel", "travel-04", "Neon-lit pedestrians crossing a busy Tokyo intersection at night.", ["tokyo", "night", "neon"]],
    // Architecture
    ["Brutalist Concrete Facade", "architecture", "arch-01", "Sharp geometric shadows across a raw concrete brutalist facade.", ["brutalism", "concrete", "geometry"]],
    ["Glass Spiral Staircase", "architecture", "arch-02", "A glass and steel spiral staircase coiling through an atrium.", ["staircase", "glass", "modern"]],
    ["Gothic Cathedral Interior", "architecture", "arch-03", "Soaring ribbed vaults and stained glass inside a gothic cathedral.", ["gothic", "cathedral", "vault"]],
    ["Minimalist Courtyard", "architecture", "arch-04", "A quiet minimalist courtyard with clean lines and still water.", ["minimal", "courtyard", "calm"]],
    // Space
    ["Nebula in Deep Field", "space", "space-01", "A swirling emission nebula captured in a deep-field exposure.", ["nebula", "stars", "deep-space"]],
    ["Lunar Surface Crater", "space", "space-02", "Close detail of a cratered lunar surface in harsh sunlight.", ["moon", "crater", "lunar"]],
    ["Milky Way Over Ridge", "space", "space-03", "The Milky Way arching over a dark mountain ridge at night.", ["milkyway", "night-sky", "stars"]],
    ["Saturn's Rings Close-up", "space", "space-04", "A detailed close view of Saturn's banded rings.", ["saturn", "rings", "planet"]],
    // Abstract
    ["Liquid Marble Swirl", "abstract", "abstract-01", "Ink and oil swirling together to form a marbled abstract pattern.", ["marble", "fluid", "swirl"]],
    ["Geometric Light Prism", "abstract", "abstract-02", "Refracted rainbow light passing through a glass prism.", ["prism", "light", "geometry"]],
    ["Color Smoke Diffusion", "abstract", "abstract-03", "Colored smoke diffusing in slow motion against black.", ["smoke", "color", "diffusion"]],
    ["Fractal Mosaic Pattern", "abstract", "abstract-04", "A symmetric, tile-like fractal pattern in cool tones.", ["fractal", "pattern", "mosaic"]],
  ];

  // Deterministic "uploaded date" generator so every reload shows the same demo data.
  function demoDate(offsetDays) {
    const d = new Date(2026, 5, 27); // matches "today" for this build
    d.setDate(d.getDate() - offsetDays);
    return d.toISOString().slice(0, 10);
  }

  function buildSampleImages() {
    return RAW_SAMPLES.map((row, i) => {
      const [title, category, seed, description, tags] = row;
      const photographer = PHOTOGRAPHERS[i % PHOTOGRAPHERS.length];
      const width = 1600, height = 1200;
      return {
        id: seed,
        title,
        category,
        description,
        tags,
        photographer,
        resolution: `${width} × ${height}`,
        sizeLabel: `${(1.1 + (i % 7) * 0.35).toFixed(1)} MB`,
        date: demoDate(i * 3 + 2),
        thumbUrl: `https://picsum.photos/seed/${seed}/600/450`,
        fullUrl: `https://picsum.photos/seed/${seed}/${width}/${height}`,
        isUploaded: false,
      };
    });
  }

  /* =====================================================================
     2. APP STATE
     ===================================================================== */

  const state = {
    images: [],              // full library (samples + uploads), newest uploads first
    filteredImages: [],      // current filtered/searched view
    currentCategory: "all",
    searchQuery: "",
    favoritesOnly: false,
    masonry: false,
    visibleCount: 12,
    pageSize: 12,

    favorites: new Set(),
    uploadedIds: new Set(),
    downloadedIds: new Set(),
    viewedIds: new Set(),
    recentlyViewed: [],
    recentlyDownloaded: [],

    pendingUploadFiles: [],  // staged in the upload modal before confirming

    lightboxIndex: -1,
    zoom: 1,
    rotation: 0,

    slideshow: { active: false, paused: false, timer: null, progressTimer: null, intervalMs: 3000 },

    settings: { theme: "vault-dark", animationSpeed: 1, hoverEffects: true, toastNotifications: true },
  };

  /* =====================================================================
     3. STORAGE HELPERS
     ===================================================================== */

  const LS_PREFIX = "pixelvault:";
  function lsSet(key, value) {
    try { localStorage.setItem(LS_PREFIX + key, JSON.stringify(value)); } catch (e) { /* storage unavailable — fail silently */ }
  }
  function lsGet(key, fallback) {
    try {
      const raw = localStorage.getItem(LS_PREFIX + key);
      return raw === null ? fallback : JSON.parse(raw);
    } catch (e) { return fallback; }
  }

  /* =====================================================================
     4. GENERIC UTILITIES
     ===================================================================== */

  const $ = (sel, root) => (root || document).querySelector(sel);
  const $$ = (sel, root) => Array.from((root || document).querySelectorAll(sel));

  function debounce(fn, delay) {
    let t;
    return function (...args) {
      clearTimeout(t);
      t = setTimeout(() => fn.apply(this, args), delay);
    };
  }

  function escapeHtml(str) {
    return String(str).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  }

  function slugify(str) {
    return str.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
  }

  function formatBytes(bytes) {
    if (!bytes) return "0 KB";
    const units = ["B", "KB", "MB", "GB"];
    let i = 0, val = bytes;
    while (val >= 1024 && i < units.length - 1) { val /= 1024; i++; }
    return `${val.toFixed(val < 10 && i > 0 ? 1 : 0)} ${units[i]}`;
  }

  function formatDate(iso) {
    const d = new Date(iso);
    if (isNaN(d)) return iso;
    return d.toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" });
  }

  function getImageById(id) {
    return state.images.find((img) => img.id === id);
  }

  // Toast notifications — respects the settings toggle.
  function toast(message, type = "info", icon = null) {
    if (!state.settings.toastNotifications && type !== "critical") return;
    const container = $("#toast-container");
    if (!container) return;
    const icons = { success: "fa-circle-check", error: "fa-circle-exclamation", info: "fa-circle-info", critical: "fa-triangle-exclamation" };
    const el = document.createElement("div");
    el.className = `toast ${type === "critical" ? "error" : type}`;
    el.innerHTML = `<i class="fa-solid ${icon || icons[type] || icons.info}"></i><span>${escapeHtml(message)}</span>`;
    container.appendChild(el);
    setTimeout(() => {
      el.classList.add("leaving");
      setTimeout(() => el.remove(), 400);
    }, 3200);
  }

  // Subtle material-style ripple, added to any element with .card-action/.btn-primary/etc.
  function attachRipple(el) {
    el.addEventListener("click", (e) => {
      const rect = el.getBoundingClientRect();
      const ripple = document.createElement("span");
      const size = Math.max(rect.width, rect.height) * 1.4;
      ripple.className = "ripple";
      ripple.style.width = ripple.style.height = `${size}px`;
      ripple.style.left = `${e.clientX - rect.left - size / 2}px`;
      ripple.style.top = `${e.clientY - rect.top - size / 2}px`;
      el.style.position = el.style.position || "relative";
      el.style.overflow = "hidden";
      el.appendChild(ripple);
      setTimeout(() => ripple.remove(), 650);
    });
  }

  // Animates a counter element from its current displayed value to a new target.
  function animateCounter(el, target) {
    if (!el) return;
    const from = parseInt(el.textContent.replace(/[^\d-]/g, ""), 10) || 0;
    if (from === target) { el.textContent = target; return; }
    const duration = 600 * state.settings.animationSpeed;
    const start = performance.now();
    function tick(now) {
      const p = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(from + (target - from) * eased);
      if (p < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }

  /* =====================================================================
     5. THEME ENGINE
     ===================================================================== */

  const THEMES = ["vault-dark", "vault-light", "ocean-blue", "sunset-orange", "forest-green", "purple-night"];
  const LIGHT_THEMES = new Set(["vault-light"]);

  function applyTheme(theme, save = true) {
    if (!THEMES.includes(theme)) theme = "vault-dark";
    document.documentElement.setAttribute("data-theme", theme);
    state.settings.theme = theme;
    if (save) { lsSet("settings", state.settings); }

    // Sync the quick-toggle icon (sun for light themes, moon for everything else).
    const isLight = LIGHT_THEMES.has(theme);
    $$("#theme-toggle-btn i, #theme-toggle-btn-mobile i, #fab-theme i").forEach((i) => {
      i.className = isLight ? "fa-solid fa-sun" : "fa-solid fa-moon";
    });

    // Sync active state on the settings panel swatches.
    $$(".theme-swatch").forEach((btn) => btn.classList.toggle("active", btn.dataset.theme === theme));
  }

  function quickToggleTheme() {
    const current = state.settings.theme;
    applyTheme(LIGHT_THEMES.has(current) ? "vault-dark" : "vault-light");
    toast("Theme updated", "info", "fa-palette");
  }

  /* =====================================================================
     6. CATEGORY FILTERS
     ===================================================================== */

  function distinctCategories() {
    const present = new Set(state.images.map((img) => img.category));
    return CATEGORY_ORDER.filter((c) => present.has(c));
  }

  function renderCategoryFilters() {
    const container = $("#category-filters");
    const cats = distinctCategories();
    const counts = {};
    state.images.forEach((img) => { counts[img.category] = (counts[img.category] || 0) + 1; });

    let html = `<button class="filter-chip ${state.currentCategory === "all" ? "active" : ""}" data-category="all" role="tab" aria-selected="${state.currentCategory === "all"}">
        <i class="fa-solid fa-grip"></i> All <span class="chip-count">${state.images.length}</span></button>`;

    cats.forEach((cat) => {
      const meta = CATEGORY_META[cat];
      html += `<button class="filter-chip ${state.currentCategory === cat ? "active" : ""}" data-category="${cat}" role="tab" aria-selected="${state.currentCategory === cat}">
        <i class="fa-solid ${meta.icon}"></i> ${meta.label} <span class="chip-count">${counts[cat]}</span></button>`;
    });

    container.innerHTML = html;
    $$(".filter-chip", container).forEach(attachRipple);
  }

  /* =====================================================================
     7. GALLERY RENDERING
     ===================================================================== */

  function getFilteredImages() {
    const q = state.searchQuery.trim().toLowerCase();
    return state.images.filter((img) => {
      if (state.currentCategory !== "all" && img.category !== state.currentCategory) return false;
      if (state.favoritesOnly && !state.favorites.has(img.id)) return false;
      if (q && !(img.title.toLowerCase().includes(q) || img.category.toLowerCase().includes(q) || (CATEGORY_META[img.category] && CATEGORY_META[img.category].label.toLowerCase().includes(q)))) return false;
      return true;
    });
  }

  function renderGallery() {
    const grid = $("#gallery-grid");
    const emptyState = $("#empty-state");
    const loadMoreBtn = $("#load-more-btn");

    state.filteredImages = getFilteredImages();
    const total = state.filteredImages.length;
    const visible = state.filteredImages.slice(0, state.visibleCount);

    // Results summary text.
    const resultsEl = $("#results-count");
    if (state.searchQuery) {
      resultsEl.textContent = `${total} result${total === 1 ? "" : "s"} for "${state.searchQuery}"`;
    } else if (state.favoritesOnly) {
      resultsEl.textContent = `${total} favorite image${total === 1 ? "" : "s"}`;
    } else if (state.currentCategory !== "all") {
      resultsEl.textContent = `${total} image${total === 1 ? "" : "s"} in ${CATEGORY_META[state.currentCategory].label}`;
    } else {
      resultsEl.textContent = `Showing all ${total} images`;
    }

    grid.innerHTML = "";

    if (total === 0) {
      emptyState.classList.remove("hidden");
      emptyState.innerHTML = buildEmptyStateMarkup();
      loadMoreBtn.classList.add("hidden");
      grid.classList.toggle("masonry", false);
      return;
    }

    emptyState.classList.add("hidden");
    grid.classList.toggle("masonry", state.masonry);

    visible.forEach((img, i) => grid.appendChild(buildCard(img, i)));

    loadMoreBtn.classList.toggle("hidden", state.visibleCount >= total);

    if (state.masonry) {
      // Defer to allow images to begin loading before measuring for the grid-span trick.
      requestAnimationFrame(layoutMasonry);
    }
  }

  function buildEmptyStateMarkup() {
    const illustration = `<svg viewBox="0 0 200 160" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect x="20" y="30" width="160" height="110" rx="14" stroke="currentColor" stroke-width="3" opacity="0.35"/>
      <circle cx="65" cy="70" r="14" stroke="currentColor" stroke-width="3" opacity="0.45"/>
      <path d="M30 125 L80 90 L115 115 L145 85 L170 110" stroke="currentColor" stroke-width="3" opacity="0.45" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
    </svg>`;

    if (state.searchQuery) {
      return `${illustration}<h3>No results for "${escapeHtml(state.searchQuery)}"</h3>
        <p>Try a different title or category — or clear your search to see everything in the vault.</p>
        <button class="btn-primary" id="empty-clear-search-btn"><i class="fa-solid fa-xmark"></i> Clear search</button>`;
    }
    if (state.favoritesOnly) {
      return `${illustration}<h3>No favorites yet</h3>
        <p>Tap the heart on any image to save it here for quick access.</p>
        <button class="btn-primary" id="empty-clear-fav-btn"><i class="fa-solid fa-images"></i> Browse the gallery</button>`;
    }
    return `${illustration}<h3>Your vault is empty</h3><p>Upload some images to get started.</p>
      <button class="btn-primary" id="empty-upload-btn"><i class="fa-solid fa-cloud-arrow-up"></i> Upload images</button>`;
  }

  function buildCard(img, indexInVisible) {
    const tpl = $("#card-template");
    const card = tpl.content.firstElementChild.cloneNode(true);
    card.dataset.id = img.id;
    card.setAttribute("aria-label", `${img.title}, ${CATEGORY_META[img.category].label}`);
    card.style.animationDelay = `${Math.min(indexInVisible, 10) * 35}ms`;
    card.draggable = true;

    const imgEl = $(".card-img", card);
    imgEl.alt = img.title;
    imgEl.src = img.thumbUrl;
    imgEl.addEventListener("load", () => {
      imgEl.classList.add("loaded");
      $(".skeleton", card).classList.add("done");
      if (state.masonry) layoutMasonryItem(card);
    });
    imgEl.addEventListener("error", () => {
      $(".skeleton", card).classList.add("done");
      imgEl.closest(".card-media").insertAdjacentHTML("beforeend", `<div class="card-img-error"><i class="fa-solid fa-image"></i><span>Image unavailable</span></div>`);
    });

    $(".card-category-tag", card).textContent = CATEGORY_META[img.category].label;
    $(".card-title", card).textContent = img.title;
    $(".card-meta", card).textContent = `${img.photographer} · ${img.resolution}`;

    const favBtn = $(".card-favorite", card);
    syncFavoriteButton(favBtn, img.id);

    // Card click anywhere (except action buttons) opens the lightbox.
    card.addEventListener("click", (e) => {
      if (e.target.closest(".card-action")) return;
      openLightboxByImageId(img.id);
    });
    card.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); openLightboxByImageId(img.id); }
    });

    $(".card-fullscreen", card).addEventListener("click", (e) => { e.stopPropagation(); openLightboxByImageId(img.id); });
    favBtn.addEventListener("click", (e) => { e.stopPropagation(); toggleFavorite(img.id); });
    $(".card-download", card).addEventListener("click", (e) => { e.stopPropagation(); downloadImage(img); });
    $(".card-share", card).addEventListener("click", (e) => { e.stopPropagation(); shareImage(img); });
    $(".card-delete", card).addEventListener("click", (e) => { e.stopPropagation(); deleteImage(img.id); });

    card.addEventListener("contextmenu", (e) => { e.preventDefault(); openContextMenu(e.clientX, e.clientY, img.id); });

    // Drag & drop reordering within the master image list.
    card.addEventListener("dragstart", () => card.classList.add("dragging"));
    card.addEventListener("dragend", () => { card.classList.remove("dragging"); persistOrderFromDOM(); });
    card.addEventListener("dragover", (e) => {
      e.preventDefault();
      const dragging = $(".image-card.dragging", card.parentElement);
      if (!dragging || dragging === card) return;
      const rect = card.getBoundingClientRect();
      const before = (e.clientX - rect.left) < rect.width / 2;
      card.parentElement.insertBefore(dragging, before ? card : card.nextSibling);
    });

    $$(".card-action", card).forEach(attachRipple);

    return card;
  }

  function syncFavoriteButton(btn, id) {
    const isFav = state.favorites.has(id);
    btn.classList.toggle("is-favorited", isFav);
    btn.setAttribute("aria-pressed", String(isFav));
    btn.querySelector("i").className = isFav ? "fa-solid fa-heart" : "fa-regular fa-heart";
  }

  // Reads the current DOM order of cards and writes it back into state.images
  // (within the currently filtered subset) — gives a real persistent reorder feel.
  function persistOrderFromDOM() {
    const ids = $$(".image-card", $("#gallery-grid")).map((c) => c.dataset.id);
    if (!ids.length) return;
    const reordered = ids.map((id) => getImageById(id)).filter(Boolean);
    const others = state.images.filter((img) => !ids.includes(img.id));
    state.images = [...reordered, ...others];
    toast("Gallery order updated", "info", "fa-arrows-up-down");
  }

  // Masonry: size each card's grid-row-span based on its rendered media height.
  function layoutMasonry() { $$(".image-card", $("#gallery-grid")).forEach(layoutMasonryItem); }
  function layoutMasonryItem(card) {
    const rowHeight = 10, rowGap = 21; // matches CSS grid-auto-rows + gap
    const media = $(".card-media", card);
    const info = $(".card-info", card);
    const contentHeight = media.offsetHeight + info.offsetHeight;
    const span = Math.ceil((contentHeight + rowGap) / (rowHeight + rowGap));
    card.style.gridRowEnd = `span ${span}`;
  }

  /* =====================================================================
     8. SEARCH & FILTER LOGIC
     ===================================================================== */

  function handleSearchInput(value) {
    state.searchQuery = value;
    state.visibleCount = state.pageSize;
    $("#search-clear-btn").classList.toggle("hidden", !value);
    renderGallery();
  }

  function setCategory(cat) {
    state.currentCategory = cat;
    state.visibleCount = state.pageSize;
    renderCategoryFilters();
    renderGallery();
  }

  /* =====================================================================
     9. FAVORITES
     ===================================================================== */

  function toggleFavorite(id) {
    const isFav = state.favorites.has(id);
    if (isFav) state.favorites.delete(id); else state.favorites.add(id);
    lsSet("favorites", Array.from(state.favorites));

    // Update every visible instance of this card's heart button.
    $$(`.image-card[data-id="${id}"] .card-favorite`).forEach((btn) => {
      syncFavoriteButton(btn, id);
      btn.classList.add("pulse");
      setTimeout(() => btn.classList.remove("pulse"), 420);
    });

    // Update the lightbox heart if this is the open image.
    const lbBtn = $("#lb-favorite-btn");
    if (lbBtn && state.lightboxIndex >= 0 && state.filteredImages[state.lightboxIndex] && state.filteredImages[state.lightboxIndex].id === id) {
      syncLightboxFavorite();
    }

    toast(!isFav ? "Added to favorites" : "Removed from favorites", "success", !isFav ? "fa-heart" : "fa-heart-crack");
    updateAllStats();

    // If we're in "favorites only" view, removing one should re-render to drop it from view.
    if (state.favoritesOnly) renderGallery();
  }

  /* =====================================================================
     10. STATS / HERO COUNTERS
     ===================================================================== */

  function updateAllStats() {
    const total = state.images.length;
    const favCount = state.favorites.size;
    const catCount = distinctCategories().filter((c) => c !== "uploads").length + (state.uploadedIds.size ? 1 : 0);

    animateCounter($("#stat-total-images"), total);
    animateCounter($("#stat-favorites"), favCount);
    animateCounter($("#stat-categories"), catCount);

    animateCounter($("#dash-total"), total);
    animateCounter($("#dash-favorites"), favCount);
    animateCounter($("#dash-uploaded"), state.uploadedIds.size);
    animateCounter($("#dash-downloaded"), state.downloadedIds.size);
    animateCounter($("#dash-viewed"), state.viewedIds.size);

    $("#fav-count-badge").textContent = favCount;
    $("#fav-count-badge").classList.toggle("hidden", favCount === 0);

    const slideEl = $("#dash-slideshow");
    slideEl.textContent = state.slideshow.active ? (state.slideshow.paused ? "Paused" : "On") : "Off";
  }

  /* =====================================================================
     11. IMAGE OF THE DAY
     ===================================================================== */

  function renderImageOfTheDay() {
    const samples = state.images.filter((img) => !img.isUploaded);
    if (!samples.length) return;
    const dayIndex = Math.floor(Date.now() / 86400000) % samples.length;
    const img = samples[dayIndex];
    const card = $("#iotd-card");
    card.innerHTML = `
      <img src="${img.fullUrl}" alt="${escapeHtml(img.title)}" loading="lazy">
      <div class="iotd-overlay">
        <div>
          <span class="iotd-badge"><i class="fa-solid fa-star"></i> Image of the day</span>
          <div class="iotd-title">${escapeHtml(img.title)}</div>
          <div class="iotd-sub">${CATEGORY_META[img.category].label} · by ${escapeHtml(img.photographer)}</div>
        </div>
        <button class="btn-primary" id="iotd-view-btn"><i class="fa-solid fa-expand"></i> View</button>
      </div>`;
    card.dataset.id = img.id;
    $("#iotd-view-btn").addEventListener("click", () => openLightboxByImageId(img.id));
  }

  /* =====================================================================
     12. LIGHTBOX
     ===================================================================== */

  function openLightboxByImageId(id) {
    // The lightbox navigates within the *currently filtered* set; if the
    // requested image isn't part of it (e.g. opened from "recently viewed"
    // while a filter is active), reset filters so it's reachable.
    let idx = state.filteredImages.findIndex((img) => img.id === id);
    if (idx === -1) {
      state.currentCategory = "all";
      state.searchQuery = "";
      state.favoritesOnly = false;
      $("#search-input").value = ""; $("#search-input-mobile").value = "";
      $("#favorites-only-btn").setAttribute("aria-pressed", "false");
      renderCategoryFilters();
      renderGallery();
      idx = state.filteredImages.findIndex((img) => img.id === id);
    }
    if (idx === -1) return;
    openLightbox(idx);
  }

  function openLightbox(index) {
    state.lightboxIndex = index;
    state.zoom = 1; state.rotation = 0;
    const img = state.filteredImages[index];
    if (!img) return;

    document.body.style.overflow = "hidden";
    $("#lightbox").classList.remove("hidden");
    renderLightboxImage();
    syncLightboxFavorite();
    $("#details-panel").classList.add("hidden");

    if (!state.viewedIds.has(img.id)) {
      state.viewedIds.add(img.id);
      lsSet("viewedIds", Array.from(state.viewedIds));
    }
    addRecentlyViewed(img.id);
    updateAllStats();
  }

  function renderLightboxImage() {
    const img = state.filteredImages[state.lightboxIndex];
    if (!img) return;
    const imageEl = $("#lightbox-image");
    imageEl.crossOrigin = "anonymous"; // enables canvas palette extraction when CORS allows it
    imageEl.src = img.fullUrl;
    imageEl.alt = img.title;
    applyZoomRotation();
    $("#lightbox-counter").textContent = `${state.lightboxIndex + 1} / ${state.filteredImages.length}`;
    if (!$("#details-panel").classList.contains("hidden")) renderDetailsPanel(img, imageEl);
  }

  function navLightbox(delta) {
    const len = state.filteredImages.length;
    if (!len) return;
    state.lightboxIndex = (state.lightboxIndex + delta + len) % len;
    state.zoom = 1; state.rotation = 0;
    renderLightboxImage();
    syncLightboxFavorite();
    const img = state.filteredImages[state.lightboxIndex];
    if (!state.viewedIds.has(img.id)) { state.viewedIds.add(img.id); lsSet("viewedIds", Array.from(state.viewedIds)); }
    addRecentlyViewed(img.id);
    updateAllStats();
  }

  function closeLightbox() {
    $("#lightbox").classList.add("hidden");
    document.body.style.overflow = "";
    stopSlideshow();
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
  }

  function syncLightboxFavorite() {
    const img = state.filteredImages[state.lightboxIndex];
    const btn = $("#lb-favorite-btn");
    if (!img || !btn) return;
    const isFav = state.favorites.has(img.id);
    btn.classList.toggle("is-favorited", isFav);
    btn.setAttribute("aria-pressed", String(isFav));
    btn.querySelector("i").className = isFav ? "fa-solid fa-heart" : "fa-regular fa-heart";
  }

  function applyZoomRotation() {
    const imageEl = $("#lightbox-image");
    imageEl.style.transform = `scale(${state.zoom}) rotate(${state.rotation}deg)`;
    $("#zoom-level-label").textContent = `${Math.round(state.zoom * 100)}%`;
  }
  function zoomBy(delta) {
    state.zoom = Math.min(4, Math.max(0.5, +(state.zoom + delta).toFixed(2)));
    applyZoomRotation();
  }
  function resetZoom() { state.zoom = 1; state.rotation = 0; applyZoomRotation(); }
  function rotateBy(deg) { state.rotation = (state.rotation + deg) % 360; applyZoomRotation(); }

  function toggleFullscreen() {
    const shell = $(".lightbox-shell");
    if (!document.fullscreenElement) {
      shell.requestFullscreen?.().catch(() => toast("Fullscreen isn't supported here", "error"));
    } else {
      document.exitFullscreen?.();
    }
  }
  document.addEventListener("fullscreenchange", () => {
    const icon = $("#lb-fullscreen-btn i");
    if (icon) icon.className = document.fullscreenElement ? "fa-solid fa-compress" : "fa-solid fa-expand";
  });

  function toggleDetailsPanel() {
    const panel = $("#details-panel");
    panel.classList.toggle("hidden");
    if (!panel.classList.contains("hidden")) renderDetailsPanel(state.filteredImages[state.lightboxIndex], $("#lightbox-image"));
  }

  function renderDetailsPanel(img, imageEl) {
    if (!img) return;
    $("#details-title").textContent = img.title;
    $("#details-category").textContent = CATEGORY_META[img.category].label;
    $("#details-description").textContent = img.description;
    $("#details-resolution").textContent = img.resolution;
    $("#details-size").textContent = img.sizeLabel;
    $("#details-date").textContent = formatDate(img.date);
    $("#details-photographer").textContent = img.photographer;
    $("#details-tags").innerHTML = img.tags.map((t) => `<span>#${escapeHtml(t)}</span>`).join("");
    renderPalette(imageEl);
  }

  function renderPalette(imageEl) {
    const wrap = $("#palette-swatches");
    wrap.innerHTML = "";
    const draw = () => {
      try {
        const canvas = document.createElement("canvas");
        canvas.width = 40; canvas.height = 30;
        const ctx = canvas.getContext("2d");
        ctx.drawImage(imageEl, 0, 0, 40, 30);
        const data = ctx.getImageData(0, 0, 40, 30).data;
        const swatchCount = 5, step = Math.floor((40 * 30) / swatchCount);
        let html = "";
        for (let i = 0; i < swatchCount; i++) {
          const p = i * step * 4;
          html += `<span style="background:rgb(${data[p]},${data[p + 1]},${data[p + 2]})" title="rgb(${data[p]}, ${data[p + 1]}, ${data[p + 2]})"></span>`;
        }
        wrap.innerHTML = html;
      } catch (e) {
        wrap.innerHTML = `<span class="palette-unavailable">Palette unavailable for this image</span>`;
      }
    };
    if (imageEl.complete && imageEl.naturalWidth) draw();
    else imageEl.addEventListener("load", draw, { once: true });
  }

  // Magnifier glass — follows the cursor over the lightbox image.
  function setupMagnifier() {
    const stage = $("#lightbox-stage");
    const glass = $("#magnifier-glass");
    const imageEl = $("#lightbox-image");
    let active = false;

    stage.addEventListener("mouseenter", () => { if (window.matchMedia("(hover:hover)").matches) active = true; });
    stage.addEventListener("mouseleave", () => { active = false; glass.classList.remove("active"); });
    stage.addEventListener("mousemove", (e) => {
      if (!active || state.zoom !== 1) { glass.classList.remove("active"); return; }
      const rect = imageEl.getBoundingClientRect();
      if (e.clientX < rect.left || e.clientX > rect.right || e.clientY < rect.top || e.clientY > rect.bottom) {
        glass.classList.remove("active"); return;
      }
      glass.classList.add("active");
      const zoomFactor = 2.5;
      const xPct = (e.clientX - rect.left) / rect.width;
      const yPct = (e.clientY - rect.top) / rect.height;
      glass.style.backgroundImage = `url(${imageEl.src})`;
      glass.style.backgroundSize = `${rect.width * zoomFactor}px ${rect.height * zoomFactor}px`;
      glass.style.backgroundPosition = `${-(xPct * rect.width * zoomFactor - 80)}px ${-(yPct * rect.height * zoomFactor - 80)}px`;
      glass.style.left = `${e.clientX - rect.left - 80 + (rect.left - stage.getBoundingClientRect().left)}px`;
      glass.style.top = `${e.clientY - rect.top - 80 + (rect.top - stage.getBoundingClientRect().top)}px`;
    });
  }

  /* =====================================================================
     13. SLIDESHOW
     ===================================================================== */

  function toggleSlideshow() {
    if (!state.slideshow.active) startSlideshow();
    else if (state.slideshow.paused) resumeSlideshow();
    else pauseSlideshow();
  }

  function startSlideshow() {
    state.slideshow.active = true;
    state.slideshow.paused = false;
    $("#slideshow-progress").classList.remove("hidden");
    $("#lb-slideshow-btn i").className = "fa-solid fa-pause";
    runSlideshowTick();
    updateAllStats();
  }
  function runSlideshowTick() {
    clearInterval(state.slideshow.timer);
    clearInterval(state.slideshow.progressTimer);
    const bar = $("#slideshow-progress-bar");
    bar.style.transition = "none"; bar.style.width = "0%";
    requestAnimationFrame(() => {
      bar.style.transition = `width ${state.slideshow.intervalMs}ms linear`;
      bar.style.width = "100%";
    });
    state.slideshow.timer = setTimeout(() => { navLightbox(1); runSlideshowTick(); }, state.slideshow.intervalMs);
  }
  function pauseSlideshow() {
    state.slideshow.paused = true;
    clearTimeout(state.slideshow.timer);
    const bar = $("#slideshow-progress-bar");
    const computed = getComputedStyle(bar).width;
    bar.style.transition = "none"; bar.style.width = computed;
    $("#lb-slideshow-btn i").className = "fa-solid fa-play";
    updateAllStats();
  }
  function resumeSlideshow() {
    state.slideshow.paused = false;
    $("#lb-slideshow-btn i").className = "fa-solid fa-pause";
    runSlideshowTick();
    updateAllStats();
  }
  function stopSlideshow() {
    state.slideshow.active = false;
    state.slideshow.paused = false;
    clearTimeout(state.slideshow.timer);
    $("#slideshow-progress")?.classList.add("hidden");
    const icon = $("#lb-slideshow-btn i");
    if (icon) icon.className = "fa-solid fa-play";
    updateAllStats();
  }

  /* =====================================================================
     14. UPLOAD
     ===================================================================== */

  const MAX_UPLOAD_BYTES = 10 * 1024 * 1024; // 10MB per file

  function openUploadModal() {
    $("#upload-overlay").classList.remove("hidden");
    $("#upload-modal").classList.remove("hidden");
  }
  function closeUploadModal() {
    $("#upload-overlay").classList.add("hidden");
    $("#upload-modal").classList.add("hidden");
  }

  function handleFiles(fileList) {
    const files = Array.from(fileList);
    let accepted = 0;
    files.forEach((file) => {
      if (!file.type.startsWith("image/")) {
        toast(`"${file.name}" isn't a supported image type`, "error", "fa-file-circle-xmark");
        return;
      }
      if (file.size > MAX_UPLOAD_BYTES) {
        toast(`"${file.name}" is over the 10MB limit`, "error", "fa-triangle-exclamation");
        return;
      }
      state.pendingUploadFiles.push(file);
      accepted++;
    });
    if (accepted) renderUploadPreviews();
  }

  function renderUploadPreviews() {
    const grid = $("#upload-preview-grid");
    grid.innerHTML = "";
    state.pendingUploadFiles.forEach((file, i) => {
      const url = URL.createObjectURL(file);
      const item = document.createElement("div");
      item.className = "upload-preview-item";
      item.innerHTML = `<img src="${url}" alt="${escapeHtml(file.name)}"><button class="upload-preview-remove" aria-label="Remove ${escapeHtml(file.name)}"><i class="fa-solid fa-xmark"></i></button>`;
      item.querySelector("button").addEventListener("click", () => {
        state.pendingUploadFiles.splice(i, 1);
        renderUploadPreviews();
      });
      grid.appendChild(item);
    });
    const n = state.pendingUploadFiles.length;
    $("#upload-status-text").textContent = n ? `${n} image${n === 1 ? "" : "s"} ready to upload` : "";
    $("#upload-confirm-btn").disabled = n === 0;
  }

  function readImageDimensions(url) {
    return new Promise((resolve) => {
      const probe = new Image();
      probe.onload = () => resolve({ w: probe.naturalWidth, h: probe.naturalHeight });
      probe.onerror = () => resolve({ w: 0, h: 0 });
      probe.src = url;
    });
  }

  async function confirmUpload() {
    if (!state.pendingUploadFiles.length) return;
    const newImages = [];
    for (const file of state.pendingUploadFiles) {
      const url = URL.createObjectURL(file);
      const dims = await readImageDimensions(url);
      const id = `upload-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      newImages.push({
        id,
        title: file.name.replace(/\.[^/.]+$/, "") || "Untitled upload",
        category: "uploads",
        description: "Uploaded by you during this session.",
        tags: ["uploaded", "session"],
        photographer: "You",
        resolution: dims.w ? `${dims.w} × ${dims.h}` : "Unknown",
        sizeLabel: formatBytes(file.size),
        date: new Date().toISOString().slice(0, 10),
        thumbUrl: url,
        fullUrl: url,
        isUploaded: true,
      });
      state.uploadedIds.add(id);
    }
    state.images = [...newImages, ...state.images];
    state.pendingUploadFiles = [];
    closeUploadModal();
    $("#upload-preview-grid").innerHTML = "";
    $("#upload-status-text").textContent = "";
    $("#upload-confirm-btn").disabled = true;
    state.currentCategory = "all";
    renderCategoryFilters();
    renderGallery();
    updateAllStats();
    toast(`${newImages.length} image${newImages.length === 1 ? "" : "s"} added to your gallery`, "success", "fa-cloud-arrow-up");
  }

  /* =====================================================================
     15. DOWNLOAD
     ===================================================================== */

  async function downloadImage(img) {
    try {
      // Create an image element to load the image
      const imgElement = new Image();
      imgElement.crossOrigin = "Anonymous";
      imgElement.src = img.fullUrl;
      
      await new Promise((resolve, reject) => {
        imgElement.onload = () => resolve();
        imgElement.onerror = () => reject(new Error("Failed to load image"));
      });

      // Use canvas to convert image to blob for download
      const canvas = document.createElement("canvas");
      canvas.width = imgElement.naturalWidth;
      canvas.height = imgElement.naturalHeight;
      const ctx = canvas.getContext("2d");
      ctx.drawImage(imgElement, 0, 0);
      
      canvas.toBlob((blob) => {
        if (!blob) throw new Error("Failed to create blob");
        
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `${slugify(img.title)}.jpg`;
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 4000);
        toast(`Downloaded "${img.title}"`, "success", "fa-download");
      }, "image/jpeg", 0.95);
    } catch (e) {
      // Fallback: open in new tab
      window.open(img.fullUrl, "_blank", "noopener");
      toast(`Opened "${img.title}" in a new tab (auto-download was blocked)`, "info", "fa-up-right-from-square");
    }
    
    if (!state.downloadedIds.has(img.id)) state.downloadedIds.add(img.id);
    lsSet("downloadedIds", Array.from(state.downloadedIds));
    addRecentlyDownloaded(img.id);
    updateAllStats();
  }

  // Delete an image from the gallery
  function deleteImage(id) {
    const img = getImageById(id);
    if (!img) return;

    // Remove from state.images
    state.images = state.images.filter((i) => i.id !== id);
    
    // Remove from favorites if it's there
    state.favorites.delete(id);
    lsSet("favorites", Array.from(state.favorites));
    
    // Remove from downloaded list if it's there
    state.downloadedIds.delete(id);
    lsSet("downloadedIds", Array.from(state.downloadedIds));
    
    // Remove from recently viewed if it's there
    state.recentlyViewed = state.recentlyViewed.filter((x) => x !== id);
    lsSet("recentlyViewed", state.recentlyViewed);
    
    // Remove from recently downloaded if it's there
    state.recentlyDownloaded = state.recentlyDownloaded.filter((x) => x !== id);
    lsSet("recentlyDownloaded", state.recentlyDownloaded);
    
    // Close lightbox if the deleted image is currently displayed
    if (state.lightboxIndex >= 0 && state.filteredImages[state.lightboxIndex]?.id === id) {
      closeLightbox();
    }
    
    // Re-render the gallery
    renderGallery();
    updateAllStats();
    
    // Show confirmation
    toast(`"${img.title}" deleted`, "info", "fa-trash");
  }

  /* =====================================================================
     16. SHARE
     ===================================================================== */

  async function shareImage(img) {
    const shareData = { title: img.title, text: `Check out "${img.title}" on PixelVault`, url: img.fullUrl };
    if (navigator.share) {
      try {
        await navigator.share(shareData);
        toast("Shared successfully", "success", "fa-share-nodes");
        return;
      } catch (e) {
        if (e.name === "AbortError") return; // user cancelled — no error needed
      }
    }
    try {
      await navigator.clipboard.writeText(img.fullUrl);
      toast("Image link copied to clipboard", "success", "fa-link");
    } catch (e) {
      toast("Couldn't copy the link automatically", "error", "fa-triangle-exclamation");
    }
  }

  /* =====================================================================
     17. SETTINGS PANEL
     ===================================================================== */

  function openSettings() {
    $("#settings-overlay").classList.remove("hidden");
    $("#settings-panel").classList.add("open");
    $("#settings-panel").setAttribute("aria-hidden", "false");
  }
  function closeSettings() {
    $("#settings-overlay").classList.add("hidden");
    $("#settings-panel").classList.remove("open");
    $("#settings-panel").setAttribute("aria-hidden", "true");
  }

  function applySettingsToUI() {
    document.documentElement.style.setProperty("--speed", state.settings.animationSpeed);
    $("#animation-speed-slider").value = state.settings.animationSpeed;
    $("#animation-speed-value").textContent = `${state.settings.animationSpeed}×`;
    $("#hover-effects-toggle").checked = state.settings.hoverEffects;
    document.body.classList.toggle("no-hover-effects", !state.settings.hoverEffects);
    $("#toast-toggle").checked = state.settings.toastNotifications;
    applyTheme(state.settings.theme, false);
  }

  function resetSettings() {
    state.settings = { theme: "vault-dark", animationSpeed: 1, hoverEffects: true, toastNotifications: true };
    lsSet("settings", state.settings);
    applySettingsToUI();
    toast("Settings reset to defaults", "success", "fa-arrows-rotate");
  }

  function clearFavorites() {
    state.favorites.clear();
    lsSet("favorites", []);
    $$(".card-favorite").forEach((btn) => syncFavoriteButton(btn, btn.closest(".image-card").dataset.id));
    syncLightboxFavorite();
    if (state.favoritesOnly) renderGallery();
    updateAllStats();
    toast("Favorites cleared", "success", "fa-heart-crack");
  }

  /* =====================================================================
     18. RECENTLY VIEWED / DOWNLOADED
     ===================================================================== */

  function addRecentlyViewed(id) {
    state.recentlyViewed = [id, ...state.recentlyViewed.filter((x) => x !== id)].slice(0, 10);
    lsSet("recentlyViewed", state.recentlyViewed);
    renderRecentStrip("#recently-viewed-strip", state.recentlyViewed, "Images you open will show up here.");
  }
  function addRecentlyDownloaded(id) {
    state.recentlyDownloaded = [id, ...state.recentlyDownloaded.filter((x) => x !== id)].slice(0, 10);
    lsSet("recentlyDownloaded", state.recentlyDownloaded);
    renderRecentStrip("#recently-downloaded-strip", state.recentlyDownloaded, "Images you download will show up here.");
  }
  function renderRecentStrip(selector, ids, emptyText) {
    const strip = $(selector);
    const valid = ids.map((id) => getImageById(id)).filter(Boolean);
    if (!valid.length) { strip.innerHTML = `<p class="recent-empty">${emptyText}</p>`; return; }
    strip.innerHTML = valid.map((img) => `<img src="${img.thumbUrl}" alt="${escapeHtml(img.title)}" data-id="${img.id}" tabindex="0">`).join("");
    $$("img", strip).forEach((el) => el.addEventListener("click", () => openLightboxByImageId(el.dataset.id)));
  }

  /* =====================================================================
     19. INFINITE SCROLL / LOAD MORE
     ===================================================================== */

  function revealMore() {
    if (state.visibleCount >= state.filteredImages.length) return;
    state.visibleCount += state.pageSize;
    renderGallery();
  }

  function setupInfiniteScroll() {
    const sentinel = $("#scroll-sentinel");
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => { if (entry.isIntersecting) revealMore(); });
    }, { rootMargin: "300px" });
    observer.observe(sentinel);
  }

  /* =====================================================================
     20. CONTEXT MENU
     ===================================================================== */

  function openContextMenu(x, y, imageId) {
    const menu = $("#context-menu");
    menu.dataset.targetId = imageId;
    menu.classList.remove("hidden");
    const rect = menu.getBoundingClientRect();
    const maxX = window.innerWidth - rect.width - 8;
    const maxY = window.innerHeight - rect.height - 8;
    menu.style.left = `${Math.min(x, maxX)}px`;
    menu.style.top = `${Math.min(y, maxY)}px`;
  }
  function closeContextMenu() { $("#context-menu").classList.add("hidden"); }

  function handleContextMenuAction(action, imageId) {
    const img = getImageById(imageId);
    if (!img) return;
    switch (action) {
      case "view": openLightboxByImageId(imageId); break;
      case "favorite": toggleFavorite(imageId); break;
      case "download": downloadImage(img); break;
      case "share": shareImage(img); break;
      case "details":
        openLightboxByImageId(imageId);
        $("#details-panel").classList.remove("hidden");
        renderDetailsPanel(img, $("#lightbox-image"));
        break;
    }
  }

  /* =====================================================================
     21. KEYBOARD SHORTCUTS
     ===================================================================== */

  function setupKeyboardShortcuts() {
    document.addEventListener("keydown", (e) => {
      const typing = ["INPUT", "TEXTAREA"].includes(document.activeElement.tagName);

      // Global shortcuts that work even while typing in fields where it makes sense.
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "f") {
        e.preventDefault();
        (window.innerWidth <= 760 ? $("#search-input-mobile") : $("#search-input")).focus();
        return;
      }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "u") {
        e.preventDefault();
        openUploadModal();
        return;
      }

      if (typing) return; // don't hijack letters while the user is typing

      if (e.key === "?") { openShortcutsModal(); return; }
      if (e.key === "Escape") {
        if (!$("#context-menu").classList.contains("hidden")) return closeContextMenu();
        if (!$("#shortcuts-modal").classList.contains("hidden")) return closeShortcutsModal();
        if (!$("#upload-modal").classList.contains("hidden")) return closeUploadModal();
        if ($("#settings-panel").classList.contains("open")) return closeSettings();
        if (!$("#lightbox").classList.contains("hidden")) return closeLightbox();
        return;
      }

      if ($("#lightbox").classList.contains("hidden")) return; // remaining shortcuts need the lightbox open

      const img = state.filteredImages[state.lightboxIndex];
      switch (e.key) {
        case "ArrowLeft": navLightbox(-1); break;
        case "ArrowRight": navLightbox(1); break;
        case " ": e.preventDefault(); toggleSlideshow(); break;
        case "f": case "F": if (img) toggleFavorite(img.id); break;
        case "d": case "D": if (img) downloadImage(img); break;
        case "s": case "S": if (img) shareImage(img); break;
        default: break;
      }
    });
  }

  function openShortcutsModal() { $("#shortcuts-overlay").classList.remove("hidden"); $("#shortcuts-modal").classList.remove("hidden"); }
  function closeShortcutsModal() { $("#shortcuts-overlay").classList.add("hidden"); $("#shortcuts-modal").classList.add("hidden"); }

  /* =====================================================================
     22. SCROLL-TO-TOP & FAB
     ===================================================================== */

  function setupScrollTopButton() {
    const btn = document.createElement("button");
    btn.id = "scroll-top-btn";
    btn.className = "scroll-top-floating";
    btn.setAttribute("aria-label", "Scroll to top");
    btn.innerHTML = `<i class="fa-solid fa-arrow-up"></i>`;
    document.body.appendChild(btn);
    btn.addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));

    let ticking = false;
    window.addEventListener("scroll", () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        btn.classList.toggle("visible", window.scrollY > 480);
        ticking = false;
      });
    });
  }

  function setupFab() {
    const main = $("#fab-main"), menu = $("#fab-menu");
    main.addEventListener("click", () => {
      const opening = !menu.classList.contains("open");
      menu.classList.toggle("open", opening);
      main.classList.toggle("open", opening);
    });
    $("#fab-upload").addEventListener("click", () => { openUploadModal(); menu.classList.remove("open"); main.classList.remove("open"); });
    $("#fab-theme").addEventListener("click", () => { quickToggleTheme(); menu.classList.remove("open"); main.classList.remove("open"); });
    $("#fab-favorites").addEventListener("click", () => {
      state.favoritesOnly = true;
      $("#favorites-only-btn").setAttribute("aria-pressed", "true");
      state.visibleCount = state.pageSize;
      renderGallery();
      $("#gallery-section").scrollIntoView({ behavior: "smooth" });
      menu.classList.remove("open"); main.classList.remove("open");
    });
    $("#fab-scrolltop").addEventListener("click", () => { window.scrollTo({ top: 0, behavior: "smooth" }); menu.classList.remove("open"); main.classList.remove("open"); });
  }

  /* =====================================================================
     23. INIT / BOOTSTRAP
     ===================================================================== */

  function loadPersistedState() {
    state.favorites = new Set(lsGet("favorites", []));
    state.downloadedIds = new Set(lsGet("downloadedIds", []));
    state.viewedIds = new Set(lsGet("viewedIds", []));
    state.recentlyViewed = lsGet("recentlyViewed", []);
    state.recentlyDownloaded = lsGet("recentlyDownloaded", []);
    state.settings = Object.assign(state.settings, lsGet("settings", {}));
  }

  function wireUpEvents() {
    // Search.
    const debouncedSearch = debounce((v) => handleSearchInput(v), 200);
    $("#search-input").addEventListener("input", (e) => { $("#search-input-mobile").value = e.target.value; debouncedSearch(e.target.value); });
    $("#search-input-mobile").addEventListener("input", (e) => { $("#search-input").value = e.target.value; debouncedSearch(e.target.value); });
    $("#search-clear-btn").addEventListener("click", () => { $("#search-input").value = ""; $("#search-input-mobile").value = ""; handleSearchInput(""); });

    // Category filters (event delegation).
    $("#category-filters").addEventListener("click", (e) => {
      const btn = e.target.closest(".filter-chip");
      if (btn) setCategory(btn.dataset.category);
    });

    // Favorites-only / masonry toggles.
    $("#favorites-only-btn").addEventListener("click", () => {
      state.favoritesOnly = !state.favoritesOnly;
      $("#favorites-only-btn").setAttribute("aria-pressed", String(state.favoritesOnly));
      state.visibleCount = state.pageSize;
      renderGallery();
    });
    $("#layout-toggle-btn").addEventListener("click", () => {
      state.masonry = !state.masonry;
      $("#layout-toggle-btn").setAttribute("aria-pressed", String(state.masonry));
      renderGallery();
    });

    // Header & mobile-nav actions.
    const bindBoth = (idA, idB, fn) => { $(idA)?.addEventListener("click", fn); $(idB)?.addEventListener("click", fn); };
    bindBoth("#upload-btn", "#upload-btn-mobile", openUploadModal);
    bindBoth("#theme-toggle-btn", "#theme-toggle-btn-mobile", quickToggleTheme);
    bindBoth("#settings-btn", "#settings-btn-mobile", openSettings);
    bindBoth("#favorites-nav-btn", "#favorites-nav-btn-mobile", () => {
      state.favoritesOnly = true;
      $("#favorites-only-btn").setAttribute("aria-pressed", "true");
      state.visibleCount = state.pageSize;
      renderGallery();
      $("#gallery-section").scrollIntoView({ behavior: "smooth" });
    });

    $("#mobile-nav-toggle").addEventListener("click", () => {
      const nav = $("#mobile-nav");
      const open = !nav.classList.contains("open");
      nav.classList.toggle("open", open);
      $("#mobile-nav-toggle").setAttribute("aria-expanded", String(open));
    });

    // Settings panel.
    $("#settings-close-btn").addEventListener("click", closeSettings);
    $("#settings-overlay").addEventListener("click", closeSettings);
    $("#theme-grid").addEventListener("click", (e) => {
      const btn = e.target.closest(".theme-swatch");
      if (btn) { applyTheme(btn.dataset.theme); toast(`${btn.textContent.trim()} theme applied`, "info", "fa-palette"); }
    });
    $("#animation-speed-slider").addEventListener("input", (e) => {
      state.settings.animationSpeed = parseFloat(e.target.value);
      document.documentElement.style.setProperty("--speed", state.settings.animationSpeed);
      $("#animation-speed-value").textContent = `${state.settings.animationSpeed}×`;
      lsSet("settings", state.settings);
    });
    $("#hover-effects-toggle").addEventListener("change", (e) => {
      state.settings.hoverEffects = e.target.checked;
      document.body.classList.toggle("no-hover-effects", !e.target.checked);
      lsSet("settings", state.settings);
    });
    $("#toast-toggle").addEventListener("change", (e) => {
      state.settings.toastNotifications = e.target.checked;
      lsSet("settings", state.settings);
    });
    $("#reset-settings-btn").addEventListener("click", resetSettings);
    $("#clear-favorites-btn").addEventListener("click", clearFavorites);

    // Upload modal.
    $("#upload-close-btn").addEventListener("click", closeUploadModal);
    $("#upload-overlay").addEventListener("click", closeUploadModal);
    $("#browse-files-btn").addEventListener("click", () => $("#file-input").click());
    $("#file-input").addEventListener("change", (e) => handleFiles(e.target.files));
    $("#upload-confirm-btn").addEventListener("click", confirmUpload);
    const dz = $("#dropzone");
    ["dragenter", "dragover"].forEach((evt) => dz.addEventListener(evt, (e) => { e.preventDefault(); dz.classList.add("drag-over"); }));
    ["dragleave", "drop"].forEach((evt) => dz.addEventListener(evt, (e) => { e.preventDefault(); dz.classList.remove("drag-over"); }));
    dz.addEventListener("drop", (e) => handleFiles(e.dataTransfer.files));

    // Lightbox.
    $("#lightbox-backdrop").addEventListener("click", closeLightbox);
    $("#lb-close-btn").addEventListener("click", closeLightbox);
    $("#lb-prev-btn").addEventListener("click", () => navLightbox(-1));
    $("#lb-next-btn").addEventListener("click", () => navLightbox(1));
    $("#lb-zoom-in-btn").addEventListener("click", () => zoomBy(0.25));
    $("#lb-zoom-out-btn").addEventListener("click", () => zoomBy(-0.25));
    $("#lb-zoom-reset-btn").addEventListener("click", resetZoom);
    $("#lb-rotate-left-btn").addEventListener("click", () => rotateBy(-90));
    $("#lb-rotate-right-btn").addEventListener("click", () => rotateBy(90));
    $("#lb-fullscreen-btn").addEventListener("click", toggleFullscreen);
    $("#lb-details-btn").addEventListener("click", toggleDetailsPanel);
    $("#lb-favorite-btn").addEventListener("click", () => { const img = state.filteredImages[state.lightboxIndex]; if (img) toggleFavorite(img.id); });
    $("#lb-download-btn").addEventListener("click", () => { const img = state.filteredImages[state.lightboxIndex]; if (img) downloadImage(img); });
    $("#lb-share-btn").addEventListener("click", () => { const img = state.filteredImages[state.lightboxIndex]; if (img) shareImage(img); });
    $("#lb-slideshow-btn").addEventListener("click", toggleSlideshow);
    $$(".lb-btn, .lb-nav").forEach(attachRipple);

    // Shortcuts modal & footer link.
    $("#shortcuts-help-link").addEventListener("click", (e) => { e.preventDefault(); openShortcutsModal(); });
    $("#shortcuts-close-btn").addEventListener("click", closeShortcutsModal);
    $("#shortcuts-overlay").addEventListener("click", closeShortcutsModal);

    // Context menu.
    $("#context-menu").addEventListener("click", (e) => {
      const li = e.target.closest("li");
      if (li) handleContextMenuAction(li.dataset.action, $("#context-menu").dataset.targetId);
      closeContextMenu();
    });
    document.addEventListener("click", (e) => { if (!e.target.closest("#context-menu")) closeContextMenu(); });
    window.addEventListener("scroll", closeContextMenu, { passive: true });

    // Empty-state action buttons (delegated, since markup is injected dynamically).
    $("#empty-state").addEventListener("click", (e) => {
      if (e.target.closest("#empty-clear-search-btn")) { $("#search-input").value = ""; $("#search-input-mobile").value = ""; handleSearchInput(""); }
      if (e.target.closest("#empty-clear-fav-btn")) { state.favoritesOnly = false; $("#favorites-only-btn").setAttribute("aria-pressed", "false"); renderGallery(); }
      if (e.target.closest("#empty-upload-btn")) openUploadModal();
    });

    $("#load-more-btn").addEventListener("click", revealMore);

    // Ripple on primary/secondary buttons across the app.
    $$(".btn-primary, .btn-secondary, .icon-btn, .toggle-chip, .filter-chip").forEach(attachRipple);
  }

  function init() {
    loadPersistedState();
    state.images = buildSampleImages();
    applySettingsToUI();

    renderCategoryFilters();
    renderGallery();
    renderImageOfTheDay();
    updateAllStats();
    renderRecentStrip("#recently-viewed-strip", state.recentlyViewed, "Images you open will show up here.");
    renderRecentStrip("#recently-downloaded-strip", state.recentlyDownloaded, "Images you download will show up here.");

    wireUpEvents();
    setupInfiniteScroll();
    setupKeyboardShortcuts();
    setupScrollTopButton();
    setupFab();
    setupMagnifier();

    window.addEventListener("resize", debounce(() => { if (state.masonry) layoutMasonry(); }, 150));

    // Hide the loading screen once everything above is in place.
    setTimeout(() => $("#loading-screen").classList.add("fade-out"), 500);
    setTimeout(() => $("#loading-screen").remove(), 1100);
  }

  document.addEventListener("DOMContentLoaded", init);
})();
