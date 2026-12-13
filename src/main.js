import { menuData } from "./data/menuData.js";
import {
  CATEGORY_CARDS,
  CATEGORY_GROUPS,
  MENU_FILTER_CATEGORIES,
} from "./data/categoryData.js";
import { CAROUSELS } from "./data/carouselData.js";

function ensureTailwindRuntime() {
  if (!document.body) return;
  const probe = document.createElement("div");
  probe.className = "hidden";
  document.body.appendChild(probe);
  const tailwindActive = window.getComputedStyle(probe).display === "none";
  probe.remove();

  if (!tailwindActive && !document.getElementById("tailwind-browser-runtime")) {
    const script = document.createElement("script");
    script.id = "tailwind-browser-runtime";
    script.src = "https://cdn.jsdelivr.net/npm/@tailwindcss/browser@4";
    document.head.appendChild(script);
  }
}

const state = {
  activeFilter: "All Menu",
  searchQuery: "",
  waiterMuted: false,
  audioCtx: null,
};

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function initLogoFallbacks() {
  const logoImages = document.querySelectorAll(".brand-logo-img");
  logoImages.forEach((img) => {
    img.addEventListener("error", () => {
      const container = img.closest(".logo-frame");
      if (!container) return;
      const isLarge = container.classList.contains("logo-lg");
      container.innerHTML = `<span class="${
        isLarge ? "text-xl" : "text-sm"
      } font-display font-bold text-[#6D0808] tracking-tight select-none">SMR</span>`;
      container.setAttribute(
        "aria-label",
        "Senea Muslim Restaurant Official Logo"
      );
    });
  });
}

function initNavbar() {
  const header = document.getElementById("site-header");
  const toggleBtn = document.getElementById("mobile-menu-toggle");
  const drawer = document.getElementById("mobile-nav-drawer");
  const iconMenu = document.getElementById("mobile-icon-menu");
  const iconClose = document.getElementById("mobile-icon-close");
  const mobileLinks = document.querySelectorAll("[data-mobile-link]");
  const exploreButtons = document.querySelectorAll("[data-explore-menu]");

  const updateScrollHeader = () => {
    if (!header) return;
    if (window.scrollY > 12) {
      header.classList.remove("bg-[#EEEAD7]/95", "shadow-xs");
      header.classList.add("bg-[#FFFFFF]/95", "backdrop-blur-md", "shadow-md");
    } else {
      header.classList.remove(
        "bg-[#FFFFFF]/95",
        "backdrop-blur-md",
        "shadow-md"
      );
      header.classList.add("bg-[#EEEAD7]/95", "shadow-xs");
    }
  };

  window.addEventListener("scroll", updateScrollHeader, { passive: true });
  updateScrollHeader();

  const setDrawerOpen = (open) => {
    if (!drawer || !toggleBtn || !iconMenu || !iconClose) return;
    drawer.classList.toggle("hidden", !open);
    iconMenu.classList.toggle("hidden", open);
    iconClose.classList.toggle("hidden", !open);
    toggleBtn.setAttribute("aria-expanded", String(open));
    toggleBtn.setAttribute(
      "aria-label",
      open ? "Close navigation menu" : "Open navigation menu"
    );
  };

  if (toggleBtn && drawer) {
    toggleBtn.addEventListener("click", () => {
      const isCurrentlyOpen = !drawer.classList.contains("hidden");
      setDrawerOpen(!isCurrentlyOpen);
    });
  }

  mobileLinks.forEach((link) => {
    link.addEventListener("click", () => setDrawerOpen(false));
  });

  exploreButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      state.activeFilter = "All Menu";
      renderMenuSection();
    });
  });
}

function renderCategoryCards() {
  const grid = document.getElementById("category-cards-grid");
  if (!grid) return;

  grid.innerHTML = CATEGORY_CARDS.map((cat) => {
    const isInteractive = !cat.comingSoon && Boolean(cat.filterKey);
    const hasPhoto = Boolean(cat.image);

    return `
      <button
        type="button"
        ${!isInteractive ? "disabled" : ""}
        data-category-filter="${escapeHtml(cat.filterKey || "")}"
        aria-label="${
          isInteractive
            ? `Explore ${escapeHtml(cat.name)} category`
            : `${escapeHtml(cat.name)} - Coming Soon`
        }"
        class="category-card group relative h-52 sm:h-64 rounded-2xl overflow-hidden text-left transition-all duration-300 shadow-md focus-visible:outline-2 focus-visible:outline-[#C9A227] ${
          isInteractive
            ? "cursor-pointer hover:-translate-y-1 hover:shadow-xl"
            : "cursor-default"
        }"
      >
        ${
          hasPhoto
            ? `<img
                src="${escapeHtml(cat.image)}"
                alt="${escapeHtml(cat.name)}"
                loading="lazy"
                referrerpolicy="no-referrer"
                class="category-card-img absolute inset-0 w-full h-full object-cover transition-transform duration-500 group-hover:scale-108"
              />`
            : ""
        }
        <div
          class="category-card-fallback ${
            hasPhoto ? "hidden" : ""
          } absolute inset-0 bg-gradient-to-br from-[#2D0000] via-[#6D0808] to-[#2D0000]"
          aria-hidden="true"
        >
          <div class="absolute inset-0 flex items-center justify-center opacity-20 select-none text-6xl sm:text-7xl">
            ${escapeHtml(cat.emoji)}
          </div>
        </div>

        <div
          class="absolute inset-0 transition-opacity duration-300 ${
            hasPhoto
              ? "bg-gradient-to-t from-[#2D0000]/95 via-[#2D0000]/45 to-[#2D0000]/20"
              : "bg-gradient-to-t from-[#2D0000]/90 via-transparent to-[#2D0000]/30"
          }"
          aria-hidden="true"
        ></div>

        <div class="relative h-full p-3.5 sm:p-5 flex flex-col justify-between border border-[#FFFFFF]/25 rounded-2xl">
          <div class="flex items-start justify-between gap-2">
            <span
              class="inline-flex items-center justify-center w-10 h-10 sm:w-11 sm:h-11 rounded-xl bg-[#FFFFFF]/15 backdrop-blur-md border border-[#FFFFFF]/30 text-xl sm:text-2xl shadow-sm"
              aria-hidden="true"
            >
              ${escapeHtml(cat.emoji)}
            </span>

            ${
              cat.comingSoon
                ? `<span class="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#2D0000]/80 backdrop-blur-md border border-[#C9A227]/60 text-[11px] sm:text-xs font-semibold text-[#C9A227]">
                    <svg class="w-3 h-3" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                      <circle cx="12" cy="12" r="10"></circle>
                      <polyline points="12 6 12 12 16 14"></polyline>
                    </svg>
                    Coming Soon
                  </span>`
                : ""
            }
          </div>

          <div class="rounded-xl bg-[#2D0000]/55 backdrop-blur-md border border-[#FFFFFF]/25 p-3 sm:p-3.5 transition-colors duration-200 group-hover:border-[#C9A227]/70">
            <h3 class="font-display text-base sm:text-lg font-bold text-[#FFFFFF] leading-snug">
              ${escapeHtml(cat.name)}
            </h3>
            ${
              isInteractive
                ? `<div class="mt-1 flex items-center justify-between text-xs sm:text-sm font-medium text-[#C9A227]">
                    <span>Explore Category</span>
                    <svg class="w-3.5 h-3.5 transition-transform duration-200 group-hover:translate-x-1" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                      <path d="M5 12h14"></path>
                      <path d="m12 5 7 7-7 7"></path>
                    </svg>
                  </div>`
                : `<p class="mt-1 text-xs text-[#EEEAD7]/80">Coming Soon</p>`
            }
          </div>
        </div>
      </button>
    `;
  }).join("");

  grid.querySelectorAll(".category-card-img").forEach((img) => {
    img.addEventListener("error", () => {
      img.classList.add("hidden");
      const fallback = img.parentElement?.querySelector(
        ".category-card-fallback"
      );
      if (fallback) fallback.classList.remove("hidden");
    });
  });

  grid.querySelectorAll(".category-card").forEach((card) => {
    card.addEventListener("click", () => {
      const filterKey = card.getAttribute("data-category-filter");
      if (!filterKey) return;
      selectCategoryAndScroll(filterKey);
    });
  });
}

function selectCategoryAndScroll(filterKey) {
  state.activeFilter = filterKey;
  state.searchQuery = "";
  const searchInput = document.getElementById("menu-search");
  if (searchInput instanceof HTMLInputElement) {
    searchInput.value = "";
  }
  renderMenuSection();
  const menuEl = document.getElementById("menu");
  if (menuEl) {
    menuEl.scrollIntoView({ behavior: "smooth" });
  }
}

function renderFilterTabs() {
  const tabsContainer = document.getElementById("category-filter-tabs");
  const groupBanner = document.getElementById("active-group-banner");
  const groupTitle = document.getElementById("active-group-title");
  const groupItems = document.getElementById("active-group-items");

  if (tabsContainer) {
    tabsContainer.innerHTML = MENU_FILTER_CATEGORIES.map((category) => {
      const isActive = state.activeFilter === category;
      return `
        <button
          type="button"
          role="tab"
          aria-selected="${isActive ? "true" : "false"}"
          data-filter-tab="${escapeHtml(category)}"
          class="px-3.5 py-2 text-xs sm:text-sm font-medium rounded-lg border transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#C9A227] ${
            isActive
              ? "bg-[#6D0808] text-[#FFFFFF] border-[#C9A227] shadow-sm"
              : "bg-[#FFFFFF] text-[#2D0000]/85 border-[#6D0808]/15 hover:border-[#C9A227] hover:text-[#6D0808]"
          }"
        >
          ${escapeHtml(category)}
        </button>
      `;
    }).join("");

    tabsContainer.querySelectorAll("[data-filter-tab]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const category = btn.getAttribute("data-filter-tab");
        if (!category) return;
        state.activeFilter = category;
        renderMenuSection();
      });
    });
  }

  const activeGroupList =
    CATEGORY_GROUPS[state.activeFilter];
  if (groupBanner && groupTitle && groupItems) {
    if (activeGroupList) {
      groupTitle.textContent = `Showing ${state.activeFilter}:`;
      groupItems.textContent = activeGroupList.join(" · ");
      groupBanner.classList.remove("hidden");
      groupBanner.classList.add("flex");
    } else {
      groupBanner.classList.add("hidden");
      groupBanner.classList.remove("flex");
    }
  }
}

function createMenuCardHtml(item) {
  const hasImage = Boolean(item.image);
  return `
    <article class="group bg-[#FFFFFF] rounded-2xl border border-[#6D0808]/12 overflow-hidden shadow-xs hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 flex flex-col">
      <div class="relative aspect-[4/3] w-full overflow-hidden bg-[#2D0000]">
        ${
          hasImage
            ? `<img
                src="${escapeHtml(item.image)}"
                alt="${escapeHtml(item.name)}"
                loading="lazy"
                referrerpolicy="no-referrer"
                class="menu-card-img w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
              />`
            : ""
        }
        <div class="menu-card-fallback ${
          hasImage ? "hidden" : "flex"
        } w-full h-full bg-gradient-to-br from-[#2D0000] via-[#6D0808] to-[#2D0000] flex-col items-center justify-center p-6 text-center">
          <div class="w-12 h-12 rounded-xl border border-[#C9A227]/60 bg-[#2D0000]/60 flex items-center justify-center mb-3">
            <svg class="w-6 h-6 text-[#C9A227]" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
              <path d="m16 2-2.3 2.3a3 3 0 0 0 0 4.2l1.8 1.8a3 3 0 0 0 4.2 0L22 8"></path>
              <path d="M15 15 3.3 3.3a4.2 4.2 0 0 0 0 6l7.3 7.3c.7.7 2 .7 2.8 0L15 15Zm0 0 7 7"></path>
              <path d="m2.1 21.8 6.4-6.3"></path>
              <path d="m19 5-7 7"></path>
            </svg>
          </div>
          <p class="font-display text-sm font-semibold text-[#EEEAD7]">
            ${escapeHtml(item.name)}
          </p>
          <p class="text-xs text-[#C9A227]/90 mt-1">
            Senea Muslim Restaurant
          </p>
        </div>
      </div>

      <div class="p-5 flex-1 flex flex-col justify-between gap-4">
        <div>
          <p class="text-xs font-medium text-[#757D6F] mb-1">
            ${escapeHtml(item.category)}
          </p>
          <h3 class="font-display text-lg font-bold text-[#6D0808] leading-snug">
            ${escapeHtml(item.name)}
          </h3>
          <p class="mt-2 text-sm text-[#2D0000]/80 leading-relaxed">
            ${escapeHtml(item.description)}
          </p>
        </div>

        <div class="pt-3 border-t border-[#EEEAD7] flex items-center justify-between gap-2">
          <span class="text-xs text-[#757D6F]">Price</span>
          <span class="font-bold text-base sm:text-lg text-[#6D0808] tabular-nums">
            <span class="text-[#C9A227] mr-1">${escapeHtml(item.price)}</span>${escapeHtml(item.currency)}
          </span>
        </div>
      </div>
    </article>
  `;
}

function renderMenuSection() {
  renderFilterTabs();

  const kicker = document.getElementById("menu-total-kicker");
  const summaryEl = document.getElementById("menu-result-summary");
  const resetBtn = document.getElementById("menu-reset-filters");
  const clearSearchBtn = document.getElementById("menu-search-clear");
  const grid = document.getElementById("menu-grid");
  const emptyState = document.getElementById("menu-empty-state");
  const emptyText = document.getElementById("menu-empty-text");

  if (kicker) {
    kicker.textContent = `${menuData.length} Freshly Prepared Dishes & Drinks`;
  }
  if (emptyText) {
    emptyText.textContent = `Try another keyword or clear your active category filter to view all ${menuData.length} items.`;
  }

  if (clearSearchBtn) {
    const hasSearch = Boolean(state.searchQuery);
    clearSearchBtn.classList.toggle("hidden", !hasSearch);
    clearSearchBtn.classList.toggle("inline-flex", hasSearch);
  }

  const query = state.searchQuery.trim().toLowerCase();
  const groupCategories = CATEGORY_GROUPS[state.activeFilter];

  const filteredItems = menuData.filter((item) => {
    const matchesCategory =
      state.activeFilter === "All Menu"
        ? true
        : groupCategories
        ? groupCategories.includes(item.category)
        : item.category === state.activeFilter;

    if (!matchesCategory) return false;
    if (!query) return true;

    return (
      item.name.toLowerCase().includes(query) ||
      item.description.toLowerCase().includes(query) ||
      item.category.toLowerCase().includes(query)
    );
  });

  if (summaryEl) {
    const itemWord = filteredItems.length === 1 ? "item" : "items";
    const categorySuffix =
      state.activeFilter !== "All Menu"
        ? ` in ${escapeHtml(state.activeFilter)}`
        : "";
    summaryEl.innerHTML = `Showing <strong class="text-[#2D0000] tabular-nums">${filteredItems.length}</strong> ${itemWord}${categorySuffix}`;
  }

  if (resetBtn) {
    const hasActiveControls =
      state.activeFilter !== "All Menu" || Boolean(state.searchQuery);
    resetBtn.classList.toggle("hidden", !hasActiveControls);
  }

  if (!grid || !emptyState) return;

  if (filteredItems.length > 0) {
    grid.classList.remove("hidden");
    emptyState.classList.add("hidden");
    grid.innerHTML = filteredItems.map(createMenuCardHtml).join("");

    grid.querySelectorAll(".menu-card-img").forEach((img) => {
      img.addEventListener("error", () => {
        img.classList.add("hidden");
        const fallback = img.parentElement?.querySelector(
          ".menu-card-fallback"
        );
        if (fallback) {
          fallback.classList.remove("hidden");
          fallback.classList.add("flex");
        }
      });
    });
  } else {
    grid.classList.add("hidden");
    grid.innerHTML = "";
    emptyState.classList.remove("hidden");
  }
}

function initMenuControls() {
  const searchInput = document.getElementById("menu-search");
  const clearSearchBtn = document.getElementById("menu-search-clear");
  const resetBtns = [
    document.getElementById("menu-reset-filters"),
    document.getElementById("menu-empty-reset"),
    document.getElementById("active-group-reset"),
  ];

  if (searchInput instanceof HTMLInputElement) {
    searchInput.addEventListener("input", (event) => {
      const target = event.target;
      if (target instanceof HTMLInputElement) {
        state.searchQuery = target.value;
        renderMenuSection();
      }
    });
  }

  if (clearSearchBtn) {
    clearSearchBtn.addEventListener("click", () => {
      state.searchQuery = "";
      if (searchInput instanceof HTMLInputElement) {
        searchInput.value = "";
        searchInput.focus();
      }
      renderMenuSection();
    });
  }

  resetBtns.forEach((btn) => {
    if (!btn) return;
    btn.addEventListener("click", () => {
      state.activeFilter = "All Menu";
      state.searchQuery = "";
      if (searchInput instanceof HTMLInputElement) {
        searchInput.value = "";
      }
      renderMenuSection();
    });
  });

  renderMenuSection();
}

function initMediaFallbacks() {
  const video = document.getElementById("restaurant-video");
  const videoFallback = document.getElementById("restaurant-video-fallback");
  if (video && videoFallback) {
    video.addEventListener("error", () => {
      video.classList.add("hidden");
      videoFallback.classList.remove("hidden");
      videoFallback.classList.add("flex");
    });
  }
}

function parseBooleanAttr(value, fallback) {
  if (value === null || value === undefined || value === "") return fallback;
  const normalized = String(value).trim().toLowerCase();
  if (normalized === "true" || normalized === "1" || normalized === "yes") {
    return true;
  }
  if (normalized === "false" || normalized === "0" || normalized === "no") {
    return false;
  }
  return fallback;
}

function parseNumberAttr(value, fallback) {
  if (value === null || value === undefined || value === "") return fallback;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
}

function resolveAspectClass(value, fallback = "aspect-[4/3]") {
  if (!value) return fallback;
  const trimmed = value.trim();
  if (trimmed.startsWith("aspect-")) return trimmed;
  if (/^\d+\/\d+$/.test(trimmed)) return `aspect-[${trimmed}]`;
  return fallback;
}

function parseShortcodeAttributes(rawAttrs) {
  /** @type {Record<string, string>} */
  const attrs = {};
  const attrRegex = /([a-zA-Z0-9_-]+)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s\]]+))/g;
  let match;
  while ((match = attrRegex.exec(rawAttrs)) !== null) {
    const key = match[1].toLowerCase();
    const val = match[2] ?? match[3] ?? match[4] ?? "";
    attrs[key] = val;
  }
  return attrs;
}

function expandCarouselShortcodes(root = document.body) {
  if (!root) return;
  const shortcodeRegex = /\[senea-carousel(?:\s+([^\]]*))?\]/gi;
  const skipTags = new Set([
    "SCRIPT",
    "STYLE",
    "NOSCRIPT",
    "TEXTAREA",
    "CODE",
    "PRE",
  ]);

  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  /** @type {Text[]} */
  const textNodes = [];
  let node;
  while ((node = walker.nextNode())) {
    if (!(node instanceof Text)) continue;
    const parent = node.parentElement;
    if (!parent || skipTags.has(parent.tagName)) continue;
    if (node.nodeValue && node.nodeValue.includes("[senea-carousel")) {
      textNodes.push(node);
    }
  }

  textNodes.forEach((textNode) => {
    const text = textNode.nodeValue || "";
    shortcodeRegex.lastIndex = 0;
    const fragment = document.createDocumentFragment();
    let lastIndex = 0;
    let match;

    while ((match = shortcodeRegex.exec(text)) !== null) {
      if (match.index > lastIndex) {
        fragment.appendChild(
          document.createTextNode(text.slice(lastIndex, match.index))
        );
      }

      const attrs = parseShortcodeAttributes(match[1] || "");
      const mount = document.createElement("div");
      mount.setAttribute("data-carousel", attrs.id || "custom");
      if (attrs.class) mount.className = attrs.class;

      const attrMap = {
        speed: "data-speed",
        transition: "data-transition",
        autoplay: "data-autoplay",
        pause: "data-pause-on-hover",
        loop: "data-loop",
        arrows: "data-arrows",
        dots: "data-dots",
        aspect: "data-aspect",
        radius: "data-radius",
        border: "data-border",
        bg: "data-bg",
        accent: "data-accent",
        fit: "data-fit",
        float: "data-float",
        slides: "data-slides",
        links: "data-links",
        label: "data-label",
      };

      Object.entries(attrMap).forEach(([shortKey, dataAttr]) => {
        if (attrs[shortKey] !== undefined) {
          mount.setAttribute(dataAttr, attrs[shortKey]);
        }
      });

      fragment.appendChild(mount);
      lastIndex = shortcodeRegex.lastIndex;
    }

    if (lastIndex < text.length) {
      fragment.appendChild(document.createTextNode(text.slice(lastIndex)));
    }

    textNode.parentNode?.replaceChild(fragment, textNode);
  });
}

function resolveSlidesFromElement(el, preset) {
  const inlineSlidesAttr = el.getAttribute("data-slides");
  const inlineLinksAttr = el.getAttribute("data-links");
  const defaultFit = el.getAttribute("data-fit");

  if (inlineSlidesAttr) {
    const trimmed = inlineSlidesAttr.trim();
    if (trimmed.startsWith("[")) {
      try {
        const parsed = JSON.parse(trimmed);
        if (Array.isArray(parsed)) {
          return parsed
            .filter((item) => item && typeof item.image === "string")
            .map((item, index) => ({
              image: item.image,
              alt: item.alt || `Senea Muslim Restaurant slide ${index + 1}`,
              href: item.href || "",
              target: item.target || "",
              fit: item.fit || defaultFit || "cover",
              bgClass: item.bgClass || "",
              paddingClass: item.paddingClass || "",
              filterCategory: item.filterCategory || "",
            }));
        }
      } catch {
        // Fallback to comma-separated list below
      }
    }

    const urls = trimmed
      .split(",")
      .map((u) => u.trim())
      .filter(Boolean);
    const links = inlineLinksAttr
      ? inlineLinksAttr.split(",").map((l) => l.trim())
      : [];

    return urls.map((url, index) => ({
      image: url,
      alt: `Senea Muslim Restaurant gallery image ${index + 1}`,
      href: links[index] || "",
      target: "",
      fit: defaultFit || "cover",
      bgClass: "",
      paddingClass: "",
      filterCategory: "",
    }));
  }

  const presetSlides = preset?.slides || [];
  if (!defaultFit) return presetSlides;
  return presetSlides.map((slide) => ({
    ...slide,
    fit: /** @type {"cover"|"contain"} */ (defaultFit),
  }));
}

function mountSingleCarousel(el) {
  if (!(el instanceof HTMLElement)) return;
  if (el.getAttribute("data-carousel-mounted") === "true") return;

  const carouselId = el.getAttribute("data-carousel") || "about-gallery";
  const preset = CAROUSELS[carouselId];
  const slides = resolveSlidesFromElement(el, preset);
  if (!slides.length) return;

  const rawSpeedAttr = el.getAttribute("data-speed");
  const speedMs = Math.max(
    600,
    parseNumberAttr(rawSpeedAttr, preset?.speed ?? 4000)
  );
  const transitionMs = Math.max(
    150,
    parseNumberAttr(
      el.getAttribute("data-transition"),
      preset?.transitionDuration ?? 550
    )
  );
  const autoplayDisabledBySpeed =
    rawSpeedAttr === "0" || rawSpeedAttr === "false";
  const prefersReducedMotion =
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const autoplay =
    !autoplayDisabledBySpeed &&
    !prefersReducedMotion &&
    parseBooleanAttr(el.getAttribute("data-autoplay"), preset?.autoplay ?? true);
  const pauseOnHover = parseBooleanAttr(
    el.getAttribute("data-pause-on-hover"),
    preset?.pauseOnHover ?? true
  );
  const loop = parseBooleanAttr(
    el.getAttribute("data-loop"),
    preset?.loop ?? true
  );
  const showArrows =
    slides.length > 1 &&
    parseBooleanAttr(
      el.getAttribute("data-arrows"),
      preset?.showArrows ?? true
    );
  const showDots =
    slides.length > 1 &&
    parseBooleanAttr(el.getAttribute("data-dots"), preset?.showDots ?? true);
  const enableFloat = parseBooleanAttr(
    el.getAttribute("data-float"),
    preset?.floatAnimation ?? false
  );

  const aspectClass = resolveAspectClass(
    el.getAttribute("data-aspect"),
    preset?.aspectClass || "aspect-[4/3]"
  );
  const radiusAttr = el.getAttribute("data-radius");
  const radiusClass =
    radiusAttr && radiusAttr.startsWith("rounded")
      ? radiusAttr
      : preset?.radiusClass || "rounded-2xl";
  const borderAttr = el.getAttribute("data-border");
  const borderClass =
    borderAttr && borderAttr.includes("border")
      ? borderAttr
      : preset?.borderClass || "border-2 border-[#C9A227]/60";
  const bgAttr = el.getAttribute("data-bg");
  const bgClass =
    bgAttr && bgAttr.startsWith("bg-")
      ? bgAttr
      : preset?.bgClass || "bg-[#2D0000]";
  const regionLabel =
    el.getAttribute("data-label") || "Senea Muslim Restaurant Gallery";

  const accentColor = el.getAttribute("data-accent");
  const controlBg = el.getAttribute("data-control-bg");
  const controlColor = el.getAttribute("data-control-color");

  const slidesMarkup = slides
    .map((slide, index) => {
      const isContain = slide.fit === "contain";
      const slideBg = slide.bgClass || (isContain ? "bg-[#FFFFFF]" : "");
      const imgFitClass = isContain
        ? `object-contain ${slide.paddingClass || "p-3"}`
        : "object-cover";
      const hasLink = Boolean(slide.href);
      const isExternal =
        hasLink && /^https?:\/\//i.test(String(slide.href));
      const targetAttr =
        slide.target || (isExternal ? "_blank" : "");
      const relAttr =
        targetAttr === "_blank" ? 'rel="noopener noreferrer"' : "";

      const mediaContent = `
        <img
          src="${escapeHtml(slide.image)}"
          alt="${escapeHtml(slide.alt)}"
          loading="${index === 0 ? "eager" : "lazy"}"
          decoding="async"
          referrerpolicy="no-referrer"
          class="senea-carousel-img w-full h-full ${imgFitClass} transition-transform duration-500 ease-out group-hover/carousel:scale-104"
        />
        <div
          class="senea-carousel-fallback hidden w-full h-full flex-col items-center justify-center p-6 text-center bg-gradient-to-br from-[#2D0000] to-[#6D0808]"
          aria-hidden="true"
        >
          <svg class="w-9 h-9 text-[#C9A227] mb-2.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2"></path>
            <path d="M7 2v20"></path>
            <path d="M21 15V2a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3Zm0 0v7"></path>
          </svg>
          <p class="font-display text-lg font-bold text-[#FFFFFF]">
            Senea Muslim Restaurant
          </p>
          <p class="text-xs text-[#EEEAD7]/80 mt-1">Bale Robe, Ethiopia</p>
        </div>
      `;

      return `
        <div
          class="senea-carousel-slide relative w-full h-full shrink-0 ${slideBg}"
          role="group"
          aria-roledescription="slide"
          aria-label="Slide ${index + 1} of ${slides.length}: ${escapeHtml(
        slide.alt
      )}"
        >
          ${
            hasLink
              ? `<a
                  href="${escapeHtml(slide.href)}"
                  ${targetAttr ? `target="${escapeHtml(targetAttr)}"` : ""}
                  ${relAttr}
                  ${
                    slide.filterCategory
                      ? `data-slide-filter="${escapeHtml(
                          slide.filterCategory
                        )}"`
                      : ""
                  }
                  aria-label="${escapeHtml(slide.alt)}"
                  class="block w-full h-full focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#C9A227]"
                >${mediaContent}</a>`
              : mediaContent
          }
        </div>
      `;
    })
    .join("");

  const arrowsMarkup = showArrows
    ? `
      <button
        type="button"
        data-carousel-prev
        aria-label="Previous slide"
        class="absolute left-2.5 top-1/2 -translate-y-1/2 z-10 w-10 h-10 rounded-full flex items-center justify-center border border-[#C9A227]/65 shadow-md transition-all duration-200 cursor-pointer opacity-90 sm:opacity-0 sm:group-hover/carousel:opacity-100 focus-visible:opacity-100 focus-visible:outline-2 focus-visible:outline-[#C9A227] hover:scale-105"
        style="background-color: var(--carousel-control-bg); color: var(--carousel-control-color);"
      >
        <svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="m15 18-6-6 6-6"></path>
        </svg>
      </button>
      <button
        type="button"
        data-carousel-next
        aria-label="Next slide"
        class="absolute right-2.5 top-1/2 -translate-y-1/2 z-10 w-10 h-10 rounded-full flex items-center justify-center border border-[#C9A227]/65 shadow-md transition-all duration-200 cursor-pointer opacity-90 sm:opacity-0 sm:group-hover/carousel:opacity-100 focus-visible:opacity-100 focus-visible:outline-2 focus-visible:outline-[#C9A227] hover:scale-105"
        style="background-color: var(--carousel-control-bg); color: var(--carousel-control-color);"
      >
        <svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="m9 18 6-6-6-6"></path>
        </svg>
      </button>
    `
    : "";

  const dotsMarkup = showDots
    ? `
      <div
        class="absolute bottom-2 left-1/2 -translate-x-1/2 z-10 flex items-center gap-0.5 px-2 py-0.5 rounded-full bg-[#2D0000]/65 backdrop-blur-xs border border-[#FFFFFF]/15"
        role="tablist"
        aria-label="Choose slide"
      >
        ${slides
          .map(
            (_, idx) => `
          <button
            type="button"
            role="tab"
            data-carousel-dot="${idx}"
            aria-label="Go to slide ${idx + 1}"
            aria-selected="${idx === 0 ? "true" : "false"}"
            class="senea-carousel-dot w-7 h-7 flex items-center justify-center cursor-pointer focus-visible:outline-2 focus-visible:outline-[#C9A227] rounded-full"
          >
            <span class="senea-carousel-dot-pip block w-2 h-2 rounded-full bg-[#EEEAD7]/70 border border-[#2D0000]/30 transition-all duration-200"></span>
          </button>
        `
          )
          .join("")}
      </div>
    `
    : "";

  el.setAttribute("data-carousel-mounted", "true");
  el.innerHTML = `
    <div
      class="senea-carousel group/carousel relative w-full ${aspectClass} ${radiusClass} ${borderClass} ${bgClass} overflow-hidden shadow-xl transition-shadow duration-300 hover:shadow-2xl focus-visible:outline-2 focus-visible:outline-[#C9A227] ${
        enableFloat ? "animate-about-float" : ""
      }"
      role="region"
      aria-roledescription="carousel"
      aria-label="${escapeHtml(regionLabel)}"
      tabindex="0"
    >
      <div class="senea-carousel-track" data-carousel-track>
        ${slidesMarkup}
      </div>
      ${arrowsMarkup}
      ${dotsMarkup}
    </div>
  `;

  const root = el.querySelector(".senea-carousel");
  const track = el.querySelector("[data-carousel-track]");
  if (!(root instanceof HTMLElement) || !(track instanceof HTMLElement)) return;

  root.style.setProperty("--carousel-transition-ms", `${transitionMs}ms`);
  if (accentColor) root.style.setProperty("--carousel-accent", accentColor);
  if (controlBg) root.style.setProperty("--carousel-control-bg", controlBg);
  if (controlColor) {
    root.style.setProperty("--carousel-control-color", controlColor);
  }
  if (bgAttr && !bgAttr.startsWith("bg-")) {
    root.style.backgroundColor = bgAttr;
  }
  if (borderAttr && !borderAttr.includes("border")) {
    root.style.borderColor = borderAttr;
  }
  if (radiusAttr && !radiusAttr.startsWith("rounded")) {
    root.style.borderRadius = radiusAttr;
  }

  // Image error fallbacks per slide
  root.querySelectorAll(".senea-carousel-img").forEach((img) => {
    img.addEventListener("error", () => {
      img.classList.add("hidden");
      const fallback = img.parentElement?.querySelector(
        ".senea-carousel-fallback"
      );
      if (fallback) {
        fallback.classList.remove("hidden");
        fallback.classList.add("flex");
      }
    });
  });

  // Slide link optional menu category integration
  root.querySelectorAll("[data-slide-filter]").forEach((anchor) => {
    anchor.addEventListener("click", () => {
      const category = anchor.getAttribute("data-slide-filter");
      if (!category) return;
      state.activeFilter = category;
      state.searchQuery = "";
      const searchInput = document.getElementById("menu-search");
      if (searchInput instanceof HTMLInputElement) {
        searchInput.value = "";
      }
      renderMenuSection();
    });
  });

  let currentIndex = 0;
  let timerId = /** @type {number | null} */ (null);
  let isHoverPaused = false;
  let touchStartX = 0;
  let touchStartY = 0;

  const prevBtn = root.querySelector("[data-carousel-prev]");
  const nextBtn = root.querySelector("[data-carousel-next]");
  const dotButtons = Array.from(
    root.querySelectorAll("[data-carousel-dot]")
  );

  const updateUI = () => {
    track.style.transform = `translate3d(-${currentIndex * 100}%, 0, 0)`;

    dotButtons.forEach((dot, idx) => {
      dot.setAttribute("aria-selected", idx === currentIndex ? "true" : "false");
    });

    if (!loop) {
      if (prevBtn instanceof HTMLButtonElement) {
        prevBtn.disabled = currentIndex === 0;
        prevBtn.classList.toggle("opacity-40", currentIndex === 0);
      }
      if (nextBtn instanceof HTMLButtonElement) {
        nextBtn.disabled = currentIndex === slides.length - 1;
        nextBtn.classList.toggle("opacity-40", currentIndex === slides.length - 1);
      }
    }
  };

  const goTo = (nextIndex) => {
    if (slides.length <= 1) return;
    if (loop) {
      currentIndex = ((nextIndex % slides.length) + slides.length) % slides.length;
    } else {
      currentIndex = Math.max(0, Math.min(slides.length - 1, nextIndex));
    }
    updateUI();
  };

  const stopAutoplay = () => {
    if (timerId !== null) {
      window.clearInterval(timerId);
      timerId = null;
    }
  };

  const startAutoplay = () => {
    stopAutoplay();
    if (!autoplay || slides.length <= 1 || isHoverPaused || document.hidden) {
      return;
    }
    timerId = window.setInterval(() => {
      if (!loop && currentIndex >= slides.length - 1) {
        stopAutoplay();
        return;
      }
      goTo(currentIndex + 1);
    }, speedMs);
  };

  const resetAutoplay = () => {
    if (autoplay && !isHoverPaused) {
      startAutoplay();
    }
  };

  if (prevBtn) {
    prevBtn.addEventListener("click", (event) => {
      event.preventDefault();
      event.stopPropagation();
      goTo(currentIndex - 1);
      resetAutoplay();
    });
  }

  if (nextBtn) {
    nextBtn.addEventListener("click", (event) => {
      event.preventDefault();
      event.stopPropagation();
      goTo(currentIndex + 1);
      resetAutoplay();
    });
  }

  dotButtons.forEach((dot) => {
    dot.addEventListener("click", (event) => {
      event.preventDefault();
      event.stopPropagation();
      const idx = Number(dot.getAttribute("data-carousel-dot"));
      if (Number.isInteger(idx)) {
        goTo(idx);
        resetAutoplay();
      }
    });
  });

  if (pauseOnHover) {
    root.addEventListener("mouseenter", () => {
      isHoverPaused = true;
      stopAutoplay();
    });
    root.addEventListener("mouseleave", () => {
      isHoverPaused = false;
      startAutoplay();
    });
    root.addEventListener("focusin", () => {
      isHoverPaused = true;
      stopAutoplay();
    });
    root.addEventListener("focusout", (event) => {
      const nextTarget = /** @type {Node | null} */ (event.relatedTarget);
      if (!nextTarget || !root.contains(nextTarget)) {
        isHoverPaused = false;
        startAutoplay();
      }
    });
  }

  root.addEventListener("keydown", (event) => {
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      goTo(currentIndex - 1);
      resetAutoplay();
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      goTo(currentIndex + 1);
      resetAutoplay();
    }
  });

  root.addEventListener(
    "touchstart",
    (event) => {
      if (event.touches.length !== 1) return;
      touchStartX = event.touches[0].clientX;
      touchStartY = event.touches[0].clientY;
    },
    { passive: true }
  );

  root.addEventListener(
    "touchend",
    (event) => {
      if (event.changedTouches.length !== 1) return;
      const dx = event.changedTouches[0].clientX - touchStartX;
      const dy = event.changedTouches[0].clientY - touchStartY;
      if (Math.abs(dx) >= 36 && Math.abs(dx) > Math.abs(dy)) {
        goTo(dx < 0 ? currentIndex + 1 : currentIndex - 1);
        resetAutoplay();
      }
    },
    { passive: true }
  );

  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      stopAutoplay();
    } else {
      startAutoplay();
    }
  });

  updateUI();
  startAutoplay();
}

function initCarousels(root = document.body) {
  expandCarouselShortcodes(root);
  const mounts = document.querySelectorAll("[data-carousel]");
  mounts.forEach((mount) => mountSingleCarousel(mount));
}

function registerSeneaCarousel(id, config) {
  if (!id || !config) return;
  CAROUSELS[id] = config;
}

/** @type {any} */ (window).SeneaCarousel = {
  register: registerSeneaCarousel,
  refresh: () => initCarousels(document.body),
};

async function copyTextToClipboard(text) {
  if (navigator.clipboard && window.isSecureContext) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fallback below
    }
  }
  try {
    const textarea = document.createElement("textarea");
    textarea.value = text;
    textarea.style.position = "fixed";
    textarea.style.left = "-9999px";
    textarea.style.top = "-9999px";
    document.body.appendChild(textarea);
    textarea.focus();
    textarea.select();
    const ok = document.execCommand("copy");
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}

function initClipboardActions() {
  const timers = new Map();
  const copyButtons = document.querySelectorAll("[data-copy-value]");

  copyButtons.forEach((btn) => {
    btn.addEventListener("click", async () => {
      const value = btn.getAttribute("data-copy-value");
      const targetKey = btn.getAttribute("data-copy-target");
      if (!value || !targetKey) return;

      const ok = await copyTextToClipboard(value);
      if (!ok) return;

      const statusEl = document.querySelector(
        `[data-copy-status="${targetKey}"]`
      );
      const copyIcon = btn.querySelector("[data-copy-icon]");
      const checkIcon = btn.querySelector("[data-check-icon]");
      const labelEl = btn.querySelector("[data-copy-label]");
      const defaultLabel =
        btn.getAttribute("data-copy-default-label") || "Copy";

      if (statusEl) {
        statusEl.classList.remove("opacity-0");
        statusEl.classList.add("opacity-100");
      }
      if (copyIcon) copyIcon.classList.add("hidden");
      if (checkIcon) checkIcon.classList.remove("hidden");
      if (labelEl) labelEl.textContent = "Copied";

      const prevTimer = timers.get(targetKey);
      if (prevTimer) window.clearTimeout(prevTimer);

      const timer = window.setTimeout(() => {
        if (statusEl) {
          statusEl.classList.remove("opacity-100");
          statusEl.classList.add("opacity-0");
        }
        if (copyIcon) copyIcon.classList.remove("hidden");
        if (checkIcon) checkIcon.classList.add("hidden");
        if (labelEl) labelEl.textContent = defaultLabel;
      }, 2200);

      timers.set(targetKey, timer);
    });
  });
}

function initFooterCategories() {
  const list = document.getElementById("footer-category-links");
  if (!list) return;

  list.innerHTML = MENU_FILTER_CATEGORIES.filter((c) => c !== "All Menu")
    .map(
      (category) => `
      <li>
        <button
          type="button"
          data-footer-category="${escapeHtml(category)}"
          class="text-left text-[#EEEAD7]/85 hover:text-[#C9A227] transition-colors cursor-pointer"
        >
          ${escapeHtml(category)}
        </button>
      </li>
    `
    )
    .join("");

  list.querySelectorAll("[data-footer-category]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const category = btn.getAttribute("data-footer-category");
      if (!category) return;
      selectCategoryAndScroll(category);
    });
  });
}

function playWaiterBeep() {
  const AudioContextClass =
    window.AudioContext ||
    /** @type {any} */ (window).webkitAudioContext;

  if (!AudioContextClass) return;

  try {
    if (!state.audioCtx || state.audioCtx.state === "closed") {
      state.audioCtx = new AudioContextClass();
    }
    const audioContext = state.audioCtx;

    if (audioContext.state === "suspended") {
      audioContext.resume().catch(() => {});
    }

    const oscillator = audioContext.createOscillator();
    const gain = audioContext.createGain();

    oscillator.type = "sine";
    oscillator.frequency.value = 880;

    gain.gain.setValueAtTime(0.15, audioContext.currentTime);
    gain.gain.exponentialRampToValueAtTime(
      0.001,
      audioContext.currentTime + 0.25
    );

    oscillator.connect(gain);
    gain.connect(audioContext.destination);

    oscillator.start();
    oscillator.stop(audioContext.currentTime + 0.25);

    oscillator.onended = () => {
      oscillator.disconnect();
      gain.disconnect();
    };
  } catch {
    // Ignore audio errors on restricted devices
  }
}

function initCallWaiter() {
  const callBtn = document.getElementById("call-waiter-btn");
  const muteBtn = document.getElementById("waiter-mute-btn");
  const iconUnmuted = document.getElementById("waiter-icon-unmuted");
  const iconMuted = document.getElementById("waiter-icon-muted");

  if (muteBtn && iconUnmuted && iconMuted) {
    muteBtn.addEventListener("click", () => {
      state.waiterMuted = !state.waiterMuted;
      iconUnmuted.classList.toggle("hidden", state.waiterMuted);
      iconMuted.classList.toggle("hidden", !state.waiterMuted);
      muteBtn.setAttribute(
        "aria-label",
        state.waiterMuted ? "Unmute Call Waiter beep" : "Mute Call Waiter beep"
      );
      muteBtn.setAttribute(
        "title",
        state.waiterMuted ? "Unmute beep sound" : "Mute beep sound"
      );
    });
  }

  if (callBtn) {
    callBtn.addEventListener("click", () => {
      if (!state.waiterMuted) {
        playWaiterBeep();
      }
      callBtn.classList.remove("animate-waiter-ring");
      void callBtn.offsetWidth;
      callBtn.classList.add("animate-waiter-ring");
      window.setTimeout(() => {
        callBtn.classList.remove("animate-waiter-ring");
      }, 450);
    });
  }
}

function initApp() {
  ensureTailwindRuntime();
  initLogoFallbacks();
  initNavbar();
  renderCategoryCards();
  initMenuControls();
  initMediaFallbacks();
  initCarousels();
  initClipboardActions();
  initFooterCategories();
  initCallWaiter();
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initApp);
} else {
  initApp();
}
