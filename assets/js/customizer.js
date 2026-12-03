(function (window, document) {
  "use strict";

  let currentProduct = null;
  let selectedVinylName = "Oro Lucido";
  let productsListCache = null;

  function fetchProducts() {
    if (window.MOONLAB_CATALOG && typeof window.MOONLAB_CATALOG.loadProductsData === "function") {
      return window.MOONLAB_CATALOG.loadProductsData();
    }
    if (productsListCache) {
      return Promise.resolve(productsListCache);
    }
    return fetch("/data/products.json")
      .then(function (res) {
        if (!res.ok) {
          throw new Error("Impossibile caricare data/products.json");
        }
        return res.json();
      })
      .then(function (data) {
        productsListCache = Array.isArray(data.products) ? data.products : [];
        return productsListCache;
      });
  }

  function renderMainPhoto(product, photoIndex) {
    const container = document.getElementById("customizer-main-photo");
    if (!container || !product) {
      return;
    }

    const gallery = Array.isArray(product.gallery) && product.gallery.length > 0
      ? product.gallery
      : [{
          src: product.fallbackImage || "/img/placeholder-product.svg",
          webpSrc: "",
          width: 1200,
          height: 1500,
          alt: product.title
        }];

    const item = gallery[photoIndex] || gallery[0];
    container.textContent = "";

    const picture = document.createElement("picture");
    if (item.webpSrc) {
      const source = document.createElement("source");
      source.setAttribute("srcset", item.webpSrc);
      source.setAttribute("type", "image/webp");
      picture.appendChild(source);
    }

    const img = document.createElement("img");
    img.setAttribute("src", item.src || product.fallbackImage || "/img/placeholder-product.svg");
    img.setAttribute("alt", item.alt || product.title);
    img.setAttribute("width", String(item.width || 1200));
    img.setAttribute("height", String(item.height || 1500));
    img.className = "w-full h-full object-cover";
    picture.appendChild(img);

    container.appendChild(picture);
  }

  function renderThumbnails(product) {
    const thumbsWrap = document.getElementById("customizer-thumbnails");
    if (!thumbsWrap || !product) {
      return;
    }

    thumbsWrap.textContent = "";
    const gallery = Array.isArray(product.gallery) ? product.gallery : [];
    if (gallery.length <= 1) {
      return;
    }

    gallery.forEach(function (item, index) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.setAttribute("aria-pressed", index === 0 ? "true" : "false");
      btn.setAttribute("aria-label", "Mostra immagine " + (index + 1));
      btn.className = "w-14 h-16 rounded-xl overflow-hidden border-2 " +
        (index === 0 ? "border-charcoal" : "border-sand") +
        " bg-sandLight cursor-pointer";

      const img = document.createElement("img");
      img.setAttribute("src", item.src || product.fallbackImage || "/img/placeholder-product.svg");
      img.setAttribute("alt", item.alt || product.title);
      img.className = "w-full h-full object-cover";
      btn.appendChild(img);

      btn.addEventListener("click", function () {
        renderMainPhoto(product, index);
        Array.from(thumbsWrap.querySelectorAll("button")).forEach(function (b, idx) {
          const active = idx === index;
          b.setAttribute("aria-pressed", active ? "true" : "false");
          b.classList.toggle("border-charcoal", active);
          b.classList.toggle("border-sand", !active);
        });
      });

      thumbsWrap.appendChild(btn);
    });
  }

  function selectVinylColor(vinylName) {
    selectedVinylName = vinylName;
    const labelEl = document.getElementById("customizer-vinyl-label");
    if (labelEl) {
      labelEl.textContent = vinylName;
    }

    const swatchesWrap = document.getElementById("customizer-vinyl-swatches");
    if (!swatchesWrap) {
      return;
    }

    Array.from(swatchesWrap.querySelectorAll("button")).forEach(function (btn) {
      const isMatch = btn.getAttribute("data-vinyl-name") === vinylName;
      btn.setAttribute("aria-pressed", isMatch ? "true" : "false");
      btn.classList.toggle("border-charcoal", isMatch);
      btn.classList.toggle("border-sand", !isMatch);
    });
  }

  function renderVinylSwatches(defaultName) {
    const swatchesWrap = document.getElementById("customizer-vinyl-swatches");
    if (!swatchesWrap) {
      return;
    }

    swatchesWrap.textContent = "";
    const cfg = window.MOONLAB_CONFIG || {};
    const colors = Array.isArray(cfg.vinylColors) ? cfg.vinylColors : [];
    const initialName = defaultName || (colors[0] ? colors[0].name : "Oro Lucido");

    colors.forEach(function (color) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.setAttribute("data-vinyl-name", color.name);
      btn.setAttribute("aria-label", "Colore vinile termoadesivo " + color.name);
      btn.setAttribute("aria-pressed", color.name === initialName ? "true" : "false");
      btn.className = "w-8 h-8 rounded-full border-2 " +
        (color.name === initialName ? "border-charcoal" : "border-sand") +
        " cursor-pointer";
      btn.style.backgroundColor = color.hex;

      btn.addEventListener("click", function () {
        selectVinylColor(color.name);
      });

      swatchesWrap.appendChild(btn);
    });

    selectVinylColor(initialName);
  }

  function populateSizeGuide(product) {
    const wrap = document.getElementById("customizer-size-guide-wrap");
    const tbody = document.getElementById("customizer-size-guide-body");
    if (!wrap || !tbody) {
      return;
    }

    if (!product || !product.hasKimonoSizeGuide) {
      wrap.classList.add("hidden");
      tbody.textContent = "";
      return;
    }

    const rows = [
      { size: "S", chest: "108 cm", length: "86 cm" },
      { size: "M", chest: "114 cm", length: "87 cm" },
      { size: "L", chest: "118 cm", length: "88 cm" },
      { size: "XL", chest: "124 cm", length: "89 cm" },
      { size: "XXL", chest: "134 cm", length: "90 cm" }
    ];

    tbody.textContent = "";
    rows.forEach(function (row) {
      const tr = document.createElement("tr");

      const tdSize = document.createElement("td");
      tdSize.className = "py-2 px-3 font-semibold";
      tdSize.textContent = row.size;

      const tdChest = document.createElement("td");
      tdChest.className = "py-2 px-3";
      tdChest.textContent = row.chest;

      const tdLen = document.createElement("td");
      tdLen.className = "py-2 px-3";
      tdLen.textContent = row.length;

      tr.appendChild(tdSize);
      tr.appendChild(tdChest);
      tr.appendChild(tdLen);
      tbody.appendChild(tr);
    });

    wrap.classList.remove("hidden");
  }

  function populateModal(product) {
    currentProduct = product;

    const titleEl = document.getElementById("customizer-title");
    const nameEl = document.getElementById("customizer-product-name");
    const priceEl = document.getElementById("customizer-product-price");
    const fabricEl = document.getElementById("customizer-product-fabric");
    const textLabelEl = document.getElementById("customizer-text-label");
    const textInputEl = document.getElementById("customizer-text-input");
    const variantGroupEl = document.getElementById("customizer-variant-group");
    const variantLabelEl = document.getElementById("customizer-variant-label");
    const variantSelectEl = document.getElementById("customizer-variant-select");
    const dedicationGroupEl = document.getElementById("customizer-dedication-group");
    const dedicationInputEl = document.getElementById("customizer-dedication-input");
    const notesInputEl = document.getElementById("customizer-notes-input");

    if (titleEl) {
      titleEl.textContent = "Personalizza: " + product.title;
    }
    if (nameEl) {
      nameEl.textContent = product.title;
    }
    if (priceEl) {
      priceEl.textContent = window.MOONLAB_UI
        ? window.MOONLAB_UI.formatEuro(product.price)
        : "€ " + Number(product.price).toFixed(2).replace(".", ",");
    }
    if (fabricEl) {
      fabricEl.textContent = product.specNote || "";
    }
    if (textLabelEl) {
      textLabelEl.textContent = (product.textFieldLabel || "Nome o frase da realizzare") + " *";
    }
    if (textInputEl) {
      textInputEl.value = "";
      textInputEl.placeholder = product.placeholderText || "Inserisci nome o frase";
    }

    if (variantGroupEl && variantSelectEl) {
      const variants = Array.isArray(product.variants) ? product.variants : [];
      variantSelectEl.textContent = "";

      if (variants.length > 0) {
        variantGroupEl.classList.remove("hidden");
        if (variantLabelEl) {
          variantLabelEl.textContent = product.variantLabel || "Variante / Taglia";
        }
        variants.forEach(function (v) {
          const opt = document.createElement("option");
          opt.value = v;
          opt.textContent = v;
          variantSelectEl.appendChild(opt);
        });
      } else {
        variantGroupEl.classList.add("hidden");
      }
    }

    if (dedicationGroupEl && dedicationInputEl) {
      dedicationInputEl.value = "";
      dedicationGroupEl.classList.toggle("hidden", !product.hasInnerDedication);
    }

    if (notesInputEl) {
      notesInputEl.value = "";
    }

    renderMainPhoto(product, 0);
    renderThumbnails(product);
    renderVinylSwatches(product.defaultVinylName);
    populateSizeGuide(product);
  }

  function openCustomizer(productId) {
    const modalEl = document.getElementById("customizer-modal");
    if (!modalEl || !productId) {
      return;
    }

    fetchProducts()
      .then(function (products) {
        const product = products.find(function (item) {
          return item.id === productId;
        });
        if (!product) {
          if (window.MOONLAB_UI) {
            window.MOONLAB_UI.showToast("Prodotto non trovato.");
          }
          return;
        }

        populateModal(product);

        if (window.MOONLAB_UI) {
          window.MOONLAB_UI.openDialog(modalEl, {
            initialFocusSelector: "#customizer-text-input",
            onClose: function () {
              currentProduct = null;
            }
          });
        }
      })
      .catch(function () {
        if (window.MOONLAB_UI) {
          window.MOONLAB_UI.showToast("Errore nel caricamento del prodotto.");
        }
      });
  }

  function closeCustomizer() {
    const modalEl = document.getElementById("customizer-modal");
    if (modalEl && window.MOONLAB_UI) {
      window.MOONLAB_UI.closeDialog(modalEl, false);
    }
  }

  function readCustomizerPayload() {
    if (!currentProduct) {
      return null;
    }

    const textInputEl = document.getElementById("customizer-text-input");
    const variantSelectEl = document.getElementById("customizer-variant-select");
    const dedicationInputEl = document.getElementById("customizer-dedication-input");
    const notesInputEl = document.getElementById("customizer-notes-input");

    const customText = textInputEl ? textInputEl.value.trim() : "";
    if (!customText) {
      if (window.MOONLAB_UI) {
        window.MOONLAB_UI.showToast("Inserisci il nome o la frase da personalizzare.");
      }
      if (textInputEl) {
        textInputEl.focus();
      }
      return null;
    }

    const firstPhoto = Array.isArray(currentProduct.gallery) && currentProduct.gallery[0]
      ? currentProduct.gallery[0].src
      : (currentProduct.fallbackImage || "/img/placeholder-product.svg");

    return {
      productId: currentProduct.id,
      sku: currentProduct.sku,
      title: currentProduct.title,
      price: Number(currentProduct.price),
      image: firstPhoto,
      customText: customText,
      vinylColor: selectedVinylName,
      variant: variantSelectEl && variantSelectEl.value ? variantSelectEl.value : "",
      dedication: currentProduct.hasInnerDedication && dedicationInputEl
        ? dedicationInputEl.value.trim()
        : "",
      notes: notesInputEl ? notesInputEl.value.trim() : "",
      quantity: 1
    };
  }

  function handleCustomizerSubmit(event) {
    event.preventDefault();
    const item = readCustomizerPayload();
    if (!item) {
      return;
    }

    if (window.MOONLAB_CART && typeof window.MOONLAB_CART.addItem === "function") {
      window.MOONLAB_CART.addItem(item);
      closeCustomizer();
      if (window.MOONLAB_UI) {
        window.MOONLAB_UI.showToast("Creazione aggiunta al riepilogo ordine.");
      }
    }
  }

  function handleDirectWhatsAppOrder() {
    const item = readCustomizerPayload();
    if (!item) {
      return;
    }

    const cfg = window.MOONLAB_CONFIG || {};
    const siteName = cfg.siteName || "MoonLab Creazioni";
    const priceFormatted = window.MOONLAB_UI
      ? window.MOONLAB_UI.formatEuro(item.price)
      : "€ " + item.price.toFixed(2).replace(".", ",");

    const lines = [
      `Ciao ${siteName}! Vorrei ordinare questa creazione personalizzata:`,
      `• Articolo: ${item.title} (${priceFormatted})`,
      `• Scritta da realizzare: "${item.customText}"`,
      `• Colore vinile termoadesivo: ${item.vinylColor}`,
      item.variant ? `• Variante/Taglia: ${item.variant}` : "",
      item.dedication ? `• Dedica interna: "${item.dedication}"` : "",
      item.notes ? `• Note: ${item.notes}` : ""
    ].filter(Boolean);

    const waUrl = window.MOONLAB_UI
      ? window.MOONLAB_UI.buildWhatsAppUrl(lines.join("\n"))
      : `https://wa.me/393513137973?text=${encodeURIComponent(lines.join("\n"))}`;

    window.open(waUrl, "_blank", "noopener,noreferrer");
  }

  function bindCustomizerEvents() {
    const form = document.getElementById("customizer-form");
    if (form) {
      form.addEventListener("submit", handleCustomizerSubmit);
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
      if (action === "open-customizer") {
        event.preventDefault();
        openCustomizer(actionEl.getAttribute("data-product-id"));
      } else if (action === "close-customizer") {
        event.preventDefault();
        closeCustomizer();
      } else if (action === "order-single-whatsapp") {
        event.preventDefault();
        handleDirectWhatsAppOrder();
      }
    });
  }

  window.MOONLAB_CUSTOMIZER = {
    openCustomizer: openCustomizer,
    closeCustomizer: closeCustomizer
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", bindCustomizerEvents);
  } else {
    bindCustomizerEvents();
  }
})(window, document);
