(function (window, document) {
  "use strict";

  let activeCategory = "all";
  let searchQuery = "";
  let selectedRequestVinyl = "Oro Lucido";
  let pageProductsCache = null;

  function normalizeText(value) {
    return String(value || "")
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .trim();
  }

  function updateCategoryButtons() {
    const buttons = document.querySelectorAll("#category-filters .filter-btn");
    buttons.forEach(function (btn) {
      const btnFilter = btn.getAttribute("data-filter") || "all";
      const isSelected = btnFilter === activeCategory;

      btn.setAttribute("aria-pressed", isSelected ? "true" : "false");
      btn.classList.toggle("bg-charcoal", isSelected);
      btn.classList.toggle("text-ivory", isSelected);
      btn.classList.toggle("font-semibold", isSelected);

      btn.classList.toggle("bg-white", !isSelected);
      btn.classList.toggle("text-charcoal", !isSelected);
      btn.classList.toggle("border", !isSelected);
      btn.classList.toggle("border-sand", !isSelected);
      btn.classList.toggle("font-medium", !isSelected);
    });
  }

  function syncSearchInputs(value) {
    const catalogInput = document.getElementById("catalog-search-input");
    const headerInput = document.getElementById("header-search-input");
    if (catalogInput && catalogInput.value !== value) {
      catalogInput.value = value;
    }
    if (headerInput && headerInput.value !== value) {
      headerInput.value = value;
    }
  }

  function applyCatalogFilters() {
    const grid = document.getElementById("products-grid");
    const emptyState = document.getElementById("empty-catalog-state");
    if (!grid) {
      return;
    }

    const cards = Array.from(grid.querySelectorAll("article[data-category]"));
    const normalizedQuery = normalizeText(searchQuery);
    let visibleCount = 0;

    cards.forEach(function (card) {
      const cardCategory = card.getAttribute("data-category") || "";
      const cardText = normalizeText(card.textContent);

      const matchesCategory = activeCategory === "all" || cardCategory === activeCategory;
      const matchesSearch = !normalizedQuery || cardText.indexOf(normalizedQuery) !== -1;
      const isVisible = matchesCategory && matchesSearch;

      card.classList.toggle("hidden", !isVisible);
      if (isVisible) {
        visibleCount += 1;
      }
    });

    if (emptyState) {
      emptyState.classList.toggle("hidden", visibleCount > 0);
    }

    updateCategoryButtons();
  }

  function setCategoryFilter(category, shouldScroll) {
    activeCategory = category || "all";
    applyCatalogFilters();

    if (window.MOONLAB_UI && typeof window.MOONLAB_UI.toggleMobileMenu === "function") {
      window.MOONLAB_UI.toggleMobileMenu(false);
    }

    if (shouldScroll) {
      const section = document.getElementById("catalogo");
      if (section) {
        section.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    }
  }

  function resetAllFilters() {
    activeCategory = "all";
    searchQuery = "";
    syncSearchInputs("");
    applyCatalogFilters();
  }

  function selectRequestVinyl(vinylName) {
    if (!vinylName) {
      return;
    }
    selectedRequestVinyl = vinylName;

    const labelEl = document.getElementById("req-vinyl-name");
    if (labelEl) {
      labelEl.textContent = vinylName;
    }

    const buttons = document.querySelectorAll(".req-vinyl-btn");
    buttons.forEach(function (btn) {
      const isMatch = btn.getAttribute("data-vinyl-name") === vinylName;
      btn.setAttribute("aria-pressed", isMatch ? "true" : "false");
      btn.classList.toggle("border-charcoal", isMatch);
      btn.classList.toggle("border-sand", !isMatch);
    });
  }

  function handleCustomRequestSubmit(event) {
    event.preventDefault();

    const nameInput = document.getElementById("req-name");
    const occasionSelect = document.getElementById("req-occasion");
    const descInput = document.getElementById("req-description");
    if (!nameInput || !descInput) {
      return;
    }

    const customerName = nameInput.value.trim();
    const occasion = occasionSelect ? occasionSelect.value.trim() : "";
    const description = descInput.value.trim();

    if (!customerName || !description) {
      if (window.MOONLAB_UI) {
        window.MOONLAB_UI.showToast("Compila il tuo nome e la descrizione della richiesta.");
      }
      return;
    }

    const cfg = window.MOONLAB_CONFIG || {};
    const siteName = cfg.siteName || "MoonLab Creazioni";
    const lines = [
      `Ciao ${siteName}! Vorrei una richiesta su misura:`,
      `• Nome: ${customerName}`,
      occasion ? `• Categoria: ${occasion}` : "",
      `• Colore scritta preferito: ${selectedRequestVinyl}`,
      `• Dettagli: ${description}`
    ].filter(Boolean);

    const waUrl = window.MOONLAB_UI
      ? window.MOONLAB_UI.buildWhatsAppUrl(lines.join("\n"))
      : `https://wa.me/393513137973?text=${encodeURIComponent(lines.join("\n"))}`;

    window.open(waUrl, "_blank", "noopener,noreferrer");
  }

  function loadProductsData() {
    if (pageProductsCache) {
      return Promise.resolve(pageProductsCache);
    }
    return fetch("/data/products.json")
      .then(function (res) {
        if (!res.ok) {
          throw new Error("Impossibile caricare data/products.json");
        }
        return res.json();
      })
      .then(function (data) {
        pageProductsCache = Array.isArray(data.products) ? data.products : [];
        return pageProductsCache;
      });
  }

  function handleProductPageThumbSelect(thumbIndex) {
    const productId = document.body.getAttribute("data-page-product-id");
    const mainPhotoWrap = document.getElementById("product-detail-main-photo");
    if (!productId || !mainPhotoWrap) {
      return;
    }

    loadProductsData()
      .then(function (products) {
        const product = products.find(function (p) {
          return p.id === productId;
        });
        if (!product || !Array.isArray(product.gallery) || !product.gallery[thumbIndex]) {
          return;
        }

        const photo = product.gallery[thumbIndex];
        const imgEl = mainPhotoWrap.querySelector("img");
        const sourceEl = mainPhotoWrap.querySelector("source");
        if (sourceEl && photo.webpSrc) {
          sourceEl.setAttribute("srcset", photo.webpSrc);
        }
        if (imgEl) {
          imgEl.setAttribute("src", photo.src || product.fallbackImage || "/img/placeholder-product.svg");
          imgEl.setAttribute("alt", photo.alt || product.title);
        }

        const thumbBtns = document.querySelectorAll("#product-detail-thumbs [data-thumb-index]");
        thumbBtns.forEach(function (btn) {
          const isCurrent = Number(btn.getAttribute("data-thumb-index")) === thumbIndex;
          btn.setAttribute("aria-pressed", isCurrent ? "true" : "false");
          btn.classList.toggle("border-charcoal", isCurrent);
          btn.classList.toggle("border-sand", !isCurrent);
        });
      })
      .catch(function () {
        if (window.MOONLAB_UI) {
          window.MOONLAB_UI.showToast("Impossibile aggiornare l'anteprima immagine.");
        }
      });
  }

  function bindCatalogEvents() {
    const cfg = window.MOONLAB_CONFIG || {};
    if (Array.isArray(cfg.vinylColors) && cfg.vinylColors[0]) {
      selectedRequestVinyl = cfg.vinylColors[0].name;
    }

    const catalogSearchInput = document.getElementById("catalog-search-input");
    if (catalogSearchInput) {
      catalogSearchInput.addEventListener("input", function (event) {
        searchQuery = event.target.value;
        syncSearchInputs(searchQuery);
        applyCatalogFilters();
      });
    }

    const headerSearchInput = document.getElementById("header-search-input");
    if (headerSearchInput) {
      headerSearchInput.addEventListener("input", function (event) {
        searchQuery = event.target.value;
        syncSearchInputs(searchQuery);
        applyCatalogFilters();
        const section = document.getElementById("catalogo");
        if (section && searchQuery.trim().length > 0) {
          section.scrollIntoView({ behavior: "smooth", block: "start" });
        }
      });
    }

    const customRequestForm = document.getElementById("custom-request-form");
    if (customRequestForm) {
      customRequestForm.addEventListener("submit", handleCustomRequestSubmit);
    }

    document.addEventListener("click", function (event) {
      const target = event.target instanceof Element ? event.target : null;
      if (!target) {
        return;
      }

      const actionEl = target.closest("[data-action]");
      if (!actionEl) {
        return;
      }

      const action = actionEl.getAttribute("data-action");
      if (action === "filter-category") {
        const filter = actionEl.getAttribute("data-filter") || "all";
        if (document.getElementById("products-grid")) {
          event.preventDefault();
          setCategoryFilter(filter, actionEl.tagName === "A");
        }
      } else if (action === "reset-filters") {
        event.preventDefault();
        resetAllFilters();
      } else if (action === "select-request-vinyl") {
        event.preventDefault();
        selectRequestVinyl(actionEl.getAttribute("data-vinyl-name"));
      } else if (action === "select-gallery-thumb") {
        event.preventDefault();
        const idx = Number(actionEl.getAttribute("data-thumb-index"));
        if (Number.isInteger(idx) && idx >= 0) {
          handleProductPageThumbSelect(idx);
        }
      }
    });
  }

  window.MOONLAB_CATALOG = {
    loadProductsData: loadProductsData,
    setCategoryFilter: setCategoryFilter,
    resetAllFilters: resetAllFilters
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", bindCatalogEvents);
  } else {
    bindCatalogEvents();
  }
})(window, document);
