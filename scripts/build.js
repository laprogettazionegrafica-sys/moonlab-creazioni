"use strict";

const fs = require("fs");
const path = require("path");
const vm = require("vm");

const ROOT_DIR = path.resolve(__dirname, "..");
const DATA_PATH = path.join(ROOT_DIR, "data", "products.json");
const CONFIG_PATH = path.join(ROOT_DIR, "assets", "js", "config.js");
const PRODOTTI_DIR = path.join(ROOT_DIR, "prodotti");
const IMG_DIR = path.join(ROOT_DIR, "img");

function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function formatEuro(price) {
  return "€ " + Number(price).toFixed(2).replace(".", ",");
}

function buildWhatsAppUrl(baseUrl, text) {
  const cleanBase = String(baseUrl || "https://wa.me/393513137973").replace(/\/+$/, "");
  return `${cleanBase}?text=${encodeURIComponent(text)}`;
}

function loadConfig(configFilePath) {
  const code = fs.readFileSync(configFilePath, "utf8");
  const sandbox = {
    window: {},
    console
  };
  vm.runInNewContext(code, sandbox, { filename: "config.js" });
  if (!sandbox.window.MOONLAB_CONFIG) {
    throw new Error("MOONLAB_CONFIG non trovato in assets/js/config.js");
  }
  return sandbox.window.MOONLAB_CONFIG;
}

function renderLogoSvg(variant) {
  const isLightOnDark = variant === "footer";
  const mainFill = isLightOnDark ? "#FAF8F5" : "#2C2926";
  const subFill = isLightOnDark ? "#DFC388" : "#8A6A2C";
  const titleId = isLightOnDark ? "footerLogoTitle" : "headerLogoTitle";

  return `<svg class="w-44 sm:w-48 h-auto" viewBox="0 0 460 115" fill="none" xmlns="http://www.w3.org/2000/svg" role="img" aria-labelledby="${titleId}">
  <title id="${titleId}">MoonLab Creazioni</title>
  <g fill="${mainFill}">
    <path d="M18 76V42C18 28.7 28.2 19 41 19C49.5 19 56.6 23.2 60.5 29.8C64.4 23.2 71.5 19 80 19C92.8 19 103 28.7 103 42V76H88V42.5C88 36.8 84.2 33 79 33C73.8 33 70 36.8 70 42.5V76H55V42.5C55 36.8 51.2 33 46 33C40.8 33 37 36.8 37 42.5V76H18Z"/>
    <path fill-rule="evenodd" clip-rule="evenodd" d="M135 28C150.5 28 162 39.2 162 53C162 66.8 150.5 78 135 78C119.5 78 108 66.8 108 53C108 39.2 119.5 28 135 28ZM139 41.5C131.5 41.5 126 46.6 126 53C126 59.4 131.5 64.5 139 64.5C135.2 61.8 133 57.7 133 53C133 48.3 135.2 44.2 139 41.5Z"/>
    <path fill-rule="evenodd" clip-rule="evenodd" d="M192 28C207.5 28 219 39.2 219 53C219 66.8 207.5 78 192 78C176.5 78 165 66.8 165 53C165 39.2 176.5 28 192 28ZM196 41.5C188.5 41.5 183 46.6 183 53C183 59.4 188.5 64.5 196 64.5C192.2 61.8 190 57.7 190 53C190 48.3 192.2 44.2 196 41.5Z"/>
    <path d="M224 76V46C224 34.8 232.8 28 244.5 28C256.2 28 265 34.8 265 46V76H250V47.5C250 42.6 246.8 40 242.5 40C238.2 40 235 42.6 235 47.5V76H224Z"/>
    <path d="M272 19H287V62H313V76H286C277.8 76 272 70.4 272 62.2V19Z"/>
    <path fill-rule="evenodd" clip-rule="evenodd" d="M337 28C351.8 28 362 38.4 362 53V76H348V70.5C344.6 75.2 339.2 78 332.5 78C319.8 78 310 67.4 310 53C310 38.6 320.2 28 337 28ZM336.5 41C329.5 41 324.5 46.1 324.5 53C324.5 59.9 329.5 65 336.5 65C343.5 65 348.5 59.9 348.5 53C348.5 46.1 343.5 41 336.5 41Z"/>
    <path fill-rule="evenodd" clip-rule="evenodd" d="M368 17H382V34.5C385.6 30.2 391 28 397.5 28C411.5 28 422 39 422 53C422 67 411.5 78 397.5 78C381.2 78 368 66.2 368 49.5V17ZM394.5 41C387.5 41 382.5 46.1 382.5 53C382.5 59.9 387.5 65 394.5 65C401.5 65 406.5 59.9 406.5 53C406.5 46.1 401.5 41 394.5 41Z"/>
  </g>
  <text x="220" y="103" text-anchor="middle" fill="${subFill}" font-family="Montserrat, Arial, sans-serif" font-size="16" font-weight="700" letter-spacing="2.4">CREAZIONI</text>
</svg>`;
}

function renderProductPicture(product, imgItem, eagerHero) {
  const firstGallery = (product.gallery && product.gallery[0]) || {
    src: product.fallbackImage || "/img/placeholder-product.svg",
    webpSrc: "",
    width: 1200,
    height: 1500,
    alt: `${product.title} — Foto in arrivo`
  };
  const item = imgItem || firstGallery;
  const src = escapeHtml(item.src || product.fallbackImage || "/img/placeholder-product.svg");
  const webpSrc = escapeHtml(item.webpSrc || "");
  const width = Number(item.width || 1200);
  const height = Number(item.height || 1500);
  const alt = escapeHtml(item.alt || product.title);
  const loadingAttr = eagerHero ? 'loading="eager" fetchpriority="high"' : 'loading="lazy"';

  if (webpSrc) {
    return `<picture>
  <source srcset="${webpSrc}" type="image/webp">
  <img src="${src}" alt="${alt}" width="${width}" height="${height}" ${loadingAttr} class="w-full h-full object-cover">
</picture>`;
  }

  return `<img src="${src}" alt="${alt}" width="${width}" height="${height}" ${loadingAttr} class="w-full h-full object-cover">`;
}

function renderCatalogCardsHtml(products, config) {
  return products
    .map((product) => {
      const productUrl = `/prodotti/${encodeURIComponent(product.slug)}.html`;
      const waProductUrl = buildWhatsAppUrl(
        config.whatsapp.baseUrl,
        `Ciao ${config.siteName}! Vorrei informazioni su "${product.title}" (${formatEuro(product.price)}).`
      );
      const firstPhoto = (product.gallery && product.gallery[0]) || null;

      return `<article class="group bg-white rounded-3xl border border-sand overflow-hidden shadow-sm flex flex-col" data-category="${escapeHtml(product.category)}" data-product-id="${escapeHtml(product.id)}">
  <a href="${escapeHtml(productUrl)}" class="block relative aspect-[4/5] bg-sandLight overflow-hidden">
    ${renderProductPicture(product, firstPhoto, false)}
    <span class="absolute top-3.5 left-3.5 px-3 py-1.5 rounded-full text-xs font-semibold bg-ivory text-charcoal border border-sand">${escapeHtml(product.badge)}</span>
  </a>
  <div class="p-6 flex-1 flex flex-col justify-between gap-5">
    <div>
      <div class="flex items-center justify-between gap-2 text-xs text-goldDark font-semibold uppercase tracking-wider mb-1.5">
        <span>${escapeHtml(product.categoryLabel)}</span>
        <span class="text-charcoal text-base font-bold">${escapeHtml(formatEuro(product.price))}</span>
      </div>
      <h3 class="text-2xl font-semibold text-charcoal leading-snug">
        <a href="${escapeHtml(productUrl)}" class="hover:text-goldDark transition">${escapeHtml(product.title)}</a>
      </h3>
      <p class="text-xs text-goldDark font-medium mt-1.5">${escapeHtml(product.specNote)}</p>
      <p class="text-sm text-charcoalLight mt-2.5 leading-relaxed">${escapeHtml(product.description)}</p>
    </div>
    <div class="flex flex-col sm:flex-row gap-2.5">
      <button type="button" data-action="open-customizer" data-product-id="${escapeHtml(product.id)}" class="flex-1 py-3 px-4 rounded-full bg-charcoal text-ivory hover:bg-goldDark text-xs font-semibold tracking-wide transition flex items-center justify-center gap-2 cursor-pointer">
        <span>Personalizza</span>
      </button>
      <a href="${escapeHtml(productUrl)}" class="py-3 px-4 rounded-full bg-sandLight text-charcoal hover:bg-sand text-xs font-semibold text-center transition">
        Scheda
      </a>
      <a href="${escapeHtml(waProductUrl)}" target="_blank" rel="noopener noreferrer" aria-label="Chiedi informazioni su ${escapeHtml(product.title)} su WhatsApp" class="py-3 px-4 rounded-full bg-whatsappGreen text-white hover:bg-whatsappHover text-xs font-semibold text-center transition">
        WhatsApp
      </a>
    </div>
  </div>
</article>`;
    })
    .join("\n");
}

function buildJsonLdOnlineStore(config, products) {
  const baseUrl = String(config.siteUrl || "https://moonlabcreazioni.it").replace(/\/+$/, "");
  const itemListElement = products.map((p, index) => ({
    "@type": "ListItem",
    position: index + 1,
    url: `${baseUrl}/prodotti/${p.slug}.html`,
    name: p.title
  }));

  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "OnlineStore",
        "@id": `${baseUrl}/#onlinestore`,
        name: config.siteName,
        url: `${baseUrl}/`,
        telephone: config.whatsapp.display,
        priceRange: "€€",
        currenciesAccepted: "EUR",
        sameAs: [
          config.social.instagramUrl,
          config.social.tiktokUrl,
          config.social.ebayUrl
        ]
      },
      {
        "@type": "ItemList",
        "@id": `${baseUrl}/#catalog-list`,
        name: `Catalogo ${config.siteName}`,
        itemListElement
      }
    ]
  };
}

function buildIndexHtml(config, data) {
  const baseUrl = String(config.siteUrl || "https://moonlabcreazioni.it").replace(/\/+$/, "");
  const ogImageUrl = `${baseUrl}${config.defaultOgImage.startsWith("/") ? "" : "/"}${config.defaultOgImage}`;
  const jsonLdStr = JSON.stringify(buildJsonLdOnlineStore(config, data.products), null, 2);
  const catalogCardsHtml = renderCatalogCardsHtml(data.products, config);
  const waDefaultHref = buildWhatsAppUrl(config.whatsapp.baseUrl, config.whatsapp.defaultMessage);

  const featuredIds = ["box-sposa-kimono-dedica", "kimono-sposa"];
  const featuredProducts = featuredIds
    .map((id) => data.products.find((p) => p.id === id))
    .filter(Boolean);

  const featuredCardsHtml = featuredProducts
    .map((prod) => {
      const firstPhoto = (prod.gallery && prod.gallery[0]) || null;
      return `<div class="bg-white p-4 rounded-2xl border border-sand shadow-sm flex items-center gap-4">
  <div class="w-20 h-24 rounded-xl overflow-hidden bg-sandLight border border-sand shrink-0">
    ${renderProductPicture(prod, firstPhoto, false)}
  </div>
  <div class="min-w-0 flex-1">
    <span class="text-xs font-bold uppercase tracking-wider text-goldDark block">${escapeHtml(prod.categoryLabel)}</span>
    <a href="/prodotti/${escapeHtml(prod.slug)}.html" class="text-lg font-semibold text-charcoal hover:text-goldDark transition block truncate">${escapeHtml(prod.title)}</a>
    <p class="text-sm font-semibold text-charcoal mt-0.5">${escapeHtml(formatEuro(prod.price))}</p>
    <button type="button" data-action="open-customizer" data-product-id="${escapeHtml(prod.id)}" class="mt-2 inline-flex items-center px-3.5 py-1.5 rounded-full bg-charcoal text-ivory hover:bg-goldDark text-xs font-semibold transition cursor-pointer">
      Personalizza
    </button>
  </div>
</div>`;
    })
    .join("\n");

  const filterButtonsHtml = [
    `<button type="button" data-action="filter-category" data-filter="all" aria-pressed="true" class="filter-btn px-5 py-2.5 rounded-full text-sm font-semibold bg-charcoal text-ivory cursor-pointer">Tutti (${data.products.length})</button>`,
    ...data.categories.map(
      (cat) =>
        `<button type="button" data-action="filter-category" data-filter="${escapeHtml(cat.id)}" aria-pressed="false" class="filter-btn px-5 py-2.5 rounded-full text-sm font-medium bg-white text-charcoal border border-sand hover:border-goldDark cursor-pointer">${escapeHtml(cat.label)}</button>`
    )
  ].join("\n");

  const collectionsHtml = data.categories
    .map((cat) => {
      const firstProd = data.products.find((p) => p.category === cat.id);
      const firstPhoto = firstProd && firstProd.gallery && firstProd.gallery[0] ? firstProd.gallery[0] : null;
      const sampleProduct = firstProd || {
        title: cat.label,
        fallbackImage: "/img/placeholder-product.svg"
      };
      return `<article class="bg-ivory rounded-3xl p-5 border border-sand shadow-sm flex flex-col justify-between">
  <div>
    <div class="aspect-[4/5] rounded-2xl overflow-hidden bg-sandLight mb-4">
      ${renderProductPicture(sampleProduct, firstPhoto, false)}
    </div>
    <h3 class="text-2xl font-semibold text-charcoal">${escapeHtml(cat.label)}</h3>
    <p class="text-sm text-charcoalLight mt-1.5 leading-relaxed">${escapeHtml(cat.description)}</p>
  </div>
  <a href="#catalogo" data-action="filter-category" data-filter="${escapeHtml(cat.id)}" class="mt-4 inline-block text-sm font-semibold text-goldDark hover:underline">
    Vedi ${escapeHtml(cat.label)} →
  </a>
</article>`;
    })
    .join("\n");

  const vinylSwatchesHtml = config.vinylColors
    .map((v, idx) => {
      const active = idx === 0;
      return `<button type="button" data-action="select-request-vinyl" data-vinyl-name="${escapeHtml(v.name)}" aria-pressed="${active ? "true" : "false"}" aria-label="Colore vinile termoadesivo ${escapeHtml(v.name)}" class="req-vinyl-btn w-9 h-9 rounded-full border-2 ${active ? "border-charcoal" : "border-sand"} cursor-pointer" style="background-color: ${escapeHtml(v.hex)};"></button>`;
    })
    .join("\n");

  const pageTitle = `${config.siteName} | Regali Personalizzati Su Misura`;
  const metaDesc = "Creazioni personalizzate con plotter e vinile termoadesivo per sposi, nascita, bimbi e Natale. Ordini e bozze tramite WhatsApp.";

  return `<!DOCTYPE html>
<html lang="it" class="scroll-smooth">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${escapeHtml(pageTitle)}</title>
  <meta name="description" content="${escapeHtml(metaDesc)}">
  <meta name="robots" content="index, follow">
  <meta name="theme-color" content="${escapeHtml(config.themeColor)}">
  <link rel="canonical" href="${escapeHtml(baseUrl)}/">
  <link rel="icon" href="/img/placeholder-product.svg" type="image/svg+xml">

  <meta property="og:type" content="website">
  <meta property="og:locale" content="it_IT">
  <meta property="og:site_name" content="${escapeHtml(config.siteName)}">
  <meta property="og:title" content="${escapeHtml(pageTitle)}">
  <meta property="og:description" content="${escapeHtml(metaDesc)}">
  <meta property="og:url" content="${escapeHtml(baseUrl)}/">
  <meta property="og:image" content="${escapeHtml(ogImageUrl)}">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">

  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${escapeHtml(pageTitle)}">
  <meta name="twitter:description" content="${escapeHtml(metaDesc)}">
  <meta name="twitter:image" content="${escapeHtml(ogImageUrl)}">

  <link rel="stylesheet" href="/assets/css/site.css">

  <script type="application/ld+json">
${jsonLdStr}
  </script>

  <script src="/assets/js/config.js" defer></script>
  <script src="/assets/js/ui.js" defer></script>
  <script src="/assets/js/catalog.js" defer></script>
  <script src="/assets/js/customizer.js" defer></script>
  <script src="/assets/js/cart.js" defer></script>
  <script src="/assets/js/wheel.js" defer></script>
</head>
<body class="bg-ivory text-charcoal antialiased">
  <a href="#main-content" class="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:px-4 focus:py-2 focus:rounded-lg focus:bg-charcoal focus:text-ivory">
    Vai al contenuto principale
  </a>

  <div id="app-shell">
    <div class="w-full bg-charcoal text-ivory text-xs sm:text-sm py-2.5 px-4 text-center border-b border-gold/30">
      <p>${escapeHtml(config.announcementText)}</p>
    </div>

    <header class="relative z-30 w-full bg-ivory border-b border-sand">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="flex items-center justify-between h-20 gap-4">
          <div class="flex items-center lg:hidden">
            <button type="button" id="mobile-menu-btn" data-action="toggle-mobile-menu" aria-expanded="false" aria-controls="mobile-menu" aria-label="Apri o chiudi menu di navigazione" class="p-2.5 rounded-full text-charcoal hover:bg-sandLight transition cursor-pointer">
              <svg class="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
                <path stroke-linecap="round" stroke-linejoin="round" d="M4 6h16M4 12h16M4 18h16"/>
              </svg>
            </button>
          </div>

          <a href="/" class="flex items-center py-1 shrink-0" aria-label="${escapeHtml(config.siteName)} — Home">
            ${renderLogoSvg("header")}
          </a>

          <nav aria-label="Navigazione principale" class="hidden lg:flex items-center gap-6 text-sm font-medium text-charcoal">
            <a href="#catalogo" data-action="filter-category" data-filter="all" class="hover:text-goldDark transition">Tutti</a>
            <a href="#catalogo" data-action="filter-category" data-filter="sposi" class="hover:text-goldDark transition">Sposi &amp; Eventi</a>
            <a href="#catalogo" data-action="filter-category" data-filter="bimbi" class="hover:text-goldDark transition">Nascita &amp; Bimbi</a>
            <a href="#catalogo" data-action="filter-category" data-filter="natale" class="hover:text-goldDark transition">Natale &amp; Feste</a>
            <a href="#come-funziona" class="hover:text-goldDark transition">Come funziona</a>
            <a href="#richieste-su-misura" class="hover:text-goldDark transition">Su misura</a>
            <a href="#ruota-social" class="text-goldDark font-semibold hover:underline">Ruota sconti</a>
          </nav>

          <div class="flex items-center gap-2">
            <button type="button" id="header-search-toggle" data-action="toggle-header-search" aria-expanded="false" aria-controls="header-search-box" aria-label="Apri ricerca prodotti" class="p-2.5 rounded-full text-charcoal hover:bg-sandLight transition cursor-pointer">
              <svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
                <circle cx="11" cy="11" r="7"/>
                <path stroke-linecap="round" d="M20 20l-4-4"/>
              </svg>
            </button>

            <button type="button" id="cart-open-btn" data-action="open-cart" aria-label="Apri riepilogo ordine" class="relative p-2.5 rounded-full text-charcoal hover:bg-sandLight transition flex items-center gap-1.5 cursor-pointer">
              <svg class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
                <path stroke-linecap="round" stroke-linejoin="round" d="M6 7h12l-1 13H7L6 7z"/>
                <path stroke-linecap="round" d="M9 7V5a3 3 0 016 0v2"/>
              </svg>
              <span id="cart-badge" class="bg-gold text-charcoal text-xs font-bold min-w-5 h-5 px-1.5 rounded-full flex items-center justify-center">0</span>
            </button>
          </div>
        </div>

        <div id="header-search-box" class="hidden pb-4">
          <label for="header-search-input" class="sr-only">Cerca nel catalogo</label>
          <div class="relative max-w-xl mx-auto">
            <input type="search" id="header-search-input" placeholder="Cerca kimono, box sposa, body neonato, pallina..." class="w-full px-4 py-2.5 rounded-full bg-white border border-sand focus:border-goldDark focus:outline-none text-sm text-charcoal">
          </div>
        </div>
      </div>

      <div id="mobile-menu" class="hidden lg:hidden bg-ivory border-t border-sand px-6 py-5 space-y-3">
        <nav aria-label="Menu mobile" class="flex flex-col space-y-2.5 text-sm font-medium">
          <a href="#catalogo" data-action="filter-category" data-filter="all" class="py-1.5 hover:text-goldDark">Tutti i prodotti</a>
          <a href="#catalogo" data-action="filter-category" data-filter="sposi" class="py-1.5 hover:text-goldDark">Sposi &amp; Eventi</a>
          <a href="#catalogo" data-action="filter-category" data-filter="bimbi" class="py-1.5 hover:text-goldDark">Nascita &amp; Bimbi</a>
          <a href="#catalogo" data-action="filter-category" data-filter="natale" class="py-1.5 hover:text-goldDark">Natale &amp; Feste</a>
          <a href="#come-funziona" class="py-1.5 hover:text-goldDark">Come funziona</a>
          <a href="#richieste-su-misura" class="py-1.5 hover:text-goldDark">Richieste su misura</a>
          <a href="#ruota-social" class="py-1.5 text-goldDark font-semibold">Ruota sconti</a>
        </nav>
        <a href="${escapeHtml(waDefaultHref)}" target="_blank" rel="noopener noreferrer" class="w-full py-3 rounded-full bg-whatsappGreen text-white text-sm font-semibold flex items-center justify-center">
          Scrivici su WhatsApp
        </a>
      </div>
    </header>

    <main id="main-content">
      <section class="py-10 sm:py-16 lg:py-20 border-b border-sand">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div class="lg:col-span-6 space-y-6 text-center lg:text-left">
            <span class="inline-block px-4 py-1.5 rounded-full bg-sandLight border border-sand text-xs font-semibold uppercase tracking-widest text-goldDark">
              Artigianato personalizzato
            </span>
            <h1 class="text-4xl sm:text-5xl lg:text-6xl font-semibold text-charcoal leading-tight">
              Regali personalizzati su misura per sposi, bimbi e Natale
            </h1>
            <p class="text-base text-charcoalLight leading-relaxed max-w-xl mx-auto lg:mx-0">
              Ogni nome o dedica viene realizzato con cura su body neonato, cappellini, sacchetti nascita, palline natalizie in velluto rosso, grucce, wedding box e kimono sposa.
            </p>

            <div class="flex flex-col sm:flex-row gap-3 justify-center lg:justify-start">
              <a href="#catalogo" class="px-6 py-3.5 rounded-full bg-charcoal text-ivory hover:bg-goldDark text-sm font-semibold transition text-center">
                Esplora il catalogo
              </a>
              <a href="#richieste-su-misura" class="px-6 py-3.5 rounded-full bg-white text-charcoal border border-sand hover:border-goldDark text-sm font-semibold transition text-center">
                Richiedi su misura
              </a>
            </div>

            <ul class="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 text-left text-xs text-charcoal">
              <li class="p-3.5 rounded-2xl bg-white border border-sand">
                <strong class="block text-sm text-charcoal">Bozza gratuita</strong>
                <span class="text-charcoalLight">Conferma scritta su WhatsApp prima della lavorazione</span>
              </li>
              <li class="p-3.5 rounded-2xl bg-white border border-sand">
                <strong class="block text-sm text-charcoal">Spedizione rapida</strong>
                <span class="text-charcoalLight">Consegna indicativa in 48–72 ore lavorative</span>
              </li>
              <li class="p-3.5 rounded-2xl bg-white border border-sand">
                <strong class="block text-sm text-charcoal">Assistenza diretta</strong>
                <span class="text-charcoalLight">Costi e tempi confermati su WhatsApp</span>
              </li>
            </ul>
          </div>

          <div class="lg:col-span-6 space-y-4">
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
              ${featuredCardsHtml}
            </div>
          </div>
        </div>
      </section>

      <section class="py-12 sm:py-16 bg-sandLight border-b border-sand">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div class="max-w-2xl mb-8">
            <h2 class="text-3xl sm:text-4xl font-semibold text-charcoal">Le Collezioni</h2>
            <p class="text-sm text-charcoalLight mt-1.5">Seleziona una collezione per filtrare le creazioni disponibili.</p>
          </div>
          <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
            ${collectionsHtml}
          </div>
        </div>
      </section>

      <section id="catalogo" class="py-14 sm:py-20">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div class="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
            <div>
              <h2 class="text-3xl sm:text-4xl font-semibold text-charcoal">Catalogo Creazioni</h2>
              <p class="text-sm text-charcoalLight mt-1">Apri la scheda di ogni prodotto oppure personalizza e invia su WhatsApp.</p>
            </div>
            <div class="w-full md:w-80">
              <label for="catalog-search-input" class="block text-xs font-semibold uppercase tracking-wider text-charcoal mb-1.5">
                Cerca nel catalogo
              </label>
              <input type="search" id="catalog-search-input" placeholder="Es. Kimono Sposa, Body, Pallina..." class="w-full px-4 py-2.5 rounded-full bg-white border border-sand focus:border-goldDark focus:outline-none text-sm text-charcoal">
            </div>
          </div>

          <div id="category-filters" role="group" aria-label="Filtra per categoria" class="flex flex-wrap items-center gap-2.5 mb-8">
            ${filterButtonsHtml}
          </div>

          <div id="products-grid" class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
            ${catalogCardsHtml}
          </div>

          <div id="empty-catalog-state" class="hidden text-center py-12 px-6 rounded-3xl bg-sandLight border border-sand mt-8">
            <h3 class="text-2xl font-semibold text-charcoal">Nessun prodotto corrisponde ai filtri</h3>
            <p class="text-sm text-charcoalLight mt-1.5">Reimposta i filtri per visualizzare tutte le creazioni.</p>
            <button type="button" data-action="reset-filters" class="mt-4 px-5 py-2.5 rounded-full bg-charcoal text-ivory text-xs font-semibold cursor-pointer">
              Mostra tutti i prodotti
            </button>
          </div>
        </div>
      </section>

      <section id="come-funziona" class="py-14 sm:py-20 bg-sandLight border-y border-sand">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div class="max-w-2xl mb-10">
            <h2 class="text-3xl sm:text-4xl font-semibold text-charcoal">Come funziona</h2>
            <p class="text-sm text-charcoalLight mt-1.5">
              Ogni personalizzazione viene intagliata con plotter da taglio e applicata a caldo in vinile termoadesivo monocolore liscio.
            </p>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
            <article class="bg-white rounded-3xl p-6 border border-sand">
              <h3 class="text-2xl font-semibold text-charcoal">1. Scegli e personalizza</h3>
              <p class="text-sm text-charcoalLight mt-2">Indica nome o frase, colore della scritta, taglia o variante e invia il riepilogo su WhatsApp.</p>
            </article>
            <article class="bg-white rounded-3xl p-6 border border-sand">
              <h3 class="text-2xl font-semibold text-charcoal">2. Conferma la bozza</h3>
              <p class="text-sm text-charcoalLight mt-2">Ti inviamo la bozza su WhatsApp per verificare insieme scritta e disposizione prima della lavorazione.</p>
            </article>
            <article class="bg-white rounded-3xl p-6 border border-sand">
              <h3 class="text-2xl font-semibold text-charcoal">3. Realizzazione e spedizione</h3>
              <p class="text-sm text-charcoalLight mt-2">${escapeHtml(config.business.shippingInfo)}</p>
            </article>
          </div>

          <div class="bg-white rounded-3xl p-6 border border-sand space-y-3">
            <h3 class="text-2xl font-semibold text-charcoal">Domande frequenti (FAQ)</h3>
            <details class="border-t border-sand pt-3">
              <summary class="cursor-pointer text-sm font-semibold text-charcoal">Come avviene il pagamento e la conferma dell'ordine?</summary>
              <p class="text-sm text-charcoalLight mt-2">${escapeHtml(config.business.paymentInfo)}</p>
            </details>
            <details class="border-t border-sand pt-3">
              <summary class="cursor-pointer text-sm font-semibold text-charcoal">È possibile restituire un articolo personalizzato?</summary>
              <p class="text-sm text-charcoalLight mt-2">${escapeHtml(config.business.returnsInfo)}</p>
            </details>
          </div>
        </div>
      </section>

      <section id="richieste-su-misura" class="py-14 sm:py-20">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div class="bg-white rounded-3xl p-6 sm:p-10 border border-sand shadow-sm grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div class="lg:col-span-5 space-y-4">
              <h2 class="text-3xl sm:text-4xl font-semibold text-charcoal">Richieste su misura</h2>
              <p class="text-sm text-charcoalLight leading-relaxed">
                Cerchi una scritta, una taglia o un articolo non presente nella lista? Scrivici i dettagli: invierai la richiesta direttamente su WhatsApp a <strong>${escapeHtml(config.whatsapp.display)}</strong>.
              </p>
            </div>

            <form id="custom-request-form" class="lg:col-span-7 space-y-4">
              <div class="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label for="req-name" class="block text-xs font-semibold uppercase tracking-wider text-charcoal mb-1.5">Il tuo nome *</label>
                  <input type="text" id="req-name" name="reqName" required maxlength="80" class="w-full px-4 py-2.5 rounded-xl bg-ivory border border-sand focus:border-goldDark focus:outline-none text-sm text-charcoal">
                </div>
                <div>
                  <label for="req-occasion" class="block text-xs font-semibold uppercase tracking-wider text-charcoal mb-1.5">Categoria</label>
                  <select id="req-occasion" name="reqOccasion" class="w-full px-4 py-2.5 rounded-xl bg-ivory border border-sand focus:border-goldDark focus:outline-none text-sm text-charcoal">
                    <option value="Sposi & Eventi">Sposi &amp; Eventi</option>
                    <option value="Nascita & Bimbi">Nascita &amp; Bimbi</option>
                    <option value="Natale & Feste">Natale &amp; Feste</option>
                    <option value="Altra richiesta">Altra richiesta</option>
                  </select>
                </div>
              </div>

              <div>
                <label for="req-description" class="block text-xs font-semibold uppercase tracking-wider text-charcoal mb-1.5">Descrizione della richiesta *</label>
                <textarea id="req-description" name="reqDescription" rows="3" required maxlength="600" class="w-full px-4 py-2.5 rounded-xl bg-ivory border border-sand focus:border-goldDark focus:outline-none text-sm text-charcoal"></textarea>
              </div>

              <div>
                <p class="text-xs font-semibold uppercase tracking-wider text-charcoal mb-2">
                  Colore scritta preferito: <span id="req-vinyl-name" class="text-goldDark">${escapeHtml(config.vinylColors[0].name)}</span>
                </p>
                <div id="req-vinyl-swatches" class="flex flex-wrap gap-2.5">
                  ${vinylSwatchesHtml}
                </div>
              </div>

              <button type="submit" class="py-3.5 px-6 rounded-full bg-whatsappGreen hover:bg-whatsappHover text-white text-sm font-semibold transition cursor-pointer">
                Invia richiesta su WhatsApp
              </button>
            </form>
          </div>
        </div>
      </section>

      <section id="ruota-social" class="py-14 sm:py-20 bg-sandLight border-t border-sand">
        <div class="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div class="max-w-2xl mb-8">
            <h2 class="text-3xl sm:text-4xl font-semibold text-charcoal">Ruota sconti social</h2>
            <p class="text-sm text-charcoalLight mt-1.5">
              Metti un Mi Piace su Instagram o TikTok, conferma il passaggio e gira la ruota. Validità codice: ${Number(config.wheel.validityDays)} giorni.
            </p>
          </div>

          <div class="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div class="lg:col-span-6 flex flex-col items-center bg-white rounded-3xl p-6 border border-sand">
              <div class="relative w-72 h-72 sm:w-80 sm:h-80 flex items-center justify-center">
                <div id="wheel-rotator" class="wheel-rotator w-full h-full rounded-full">
                  <svg id="wheel-svg" class="w-full h-full block rounded-full" viewBox="0 0 320 320" role="img" aria-label="Ruota degli sconti MoonLab Creazioni"></svg>
                </div>
                <button type="button" id="wheel-center-btn" data-action="spin-wheel" class="w-20 h-20 rounded-full bg-charcoal text-ivory font-semibold text-xs uppercase tracking-wider border-4 border-white shadow-sm flex items-center justify-center cursor-pointer">
                  Gira
                </button>
              </div>
              <p id="wheel-status-text" aria-live="polite" class="text-sm text-charcoalLight mt-4 text-center">
                Conferma il Mi Piace sui canali social per attivare la ruota.
              </p>
            </div>

            <div class="lg:col-span-6 bg-white rounded-3xl p-6 sm:p-8 border border-sand space-y-5">
              <div id="wheel-step-confirm" class="space-y-4">
                <h3 class="text-2xl font-semibold text-charcoal">1. Metti Mi Piace e conferma</h3>
                <div class="flex flex-col sm:flex-row gap-3">
                  <a href="${escapeHtml(config.social.instagramUrl)}" target="_blank" rel="noopener noreferrer" class="flex-1 py-3 px-4 rounded-xl bg-ivory border border-sand hover:border-goldDark text-sm font-semibold text-charcoal text-center">
                    Instagram (${escapeHtml(config.social.instagramHandle)})
                  </a>
                  <a href="${escapeHtml(config.social.tiktokUrl)}" target="_blank" rel="noopener noreferrer" class="flex-1 py-3 px-4 rounded-xl bg-ivory border border-sand hover:border-goldDark text-sm font-semibold text-charcoal text-center">
                    TikTok (${escapeHtml(config.social.tiktokHandle)})
                  </a>
                </div>
                <button type="button" id="wheel-confirm-btn" data-action="confirm-social-like" class="w-full py-3.5 px-5 rounded-full bg-charcoal text-ivory hover:bg-goldDark text-sm font-semibold transition cursor-pointer">
                  Conferma
                </button>
              </div>

              <div id="wheel-result-box" aria-live="polite" class="hidden p-4 rounded-2xl bg-ivory border border-goldDark space-y-2">
                <p class="text-xs font-bold uppercase tracking-wider text-goldDark">Vantaggio estratto</p>
                <p id="wheel-won-label" class="text-xl font-semibold text-charcoal"></p>
                <p class="text-sm text-charcoal">Codice: <strong id="wheel-won-code"></strong></p>
                <p id="wheel-won-detail" class="text-xs text-charcoalLight"></p>
                <a id="wheel-wa-redeem" href="${escapeHtml(waDefaultHref)}" target="_blank" rel="noopener noreferrer" class="inline-block mt-2 py-2.5 px-5 rounded-full bg-whatsappGreen text-white text-xs font-semibold">
                  Invia codice e screenshot su WhatsApp
                </a>
              </div>

              <details class="border-t border-sand pt-4">
                <summary class="cursor-pointer text-sm font-semibold text-charcoal">Regolamento e probabilità della ruota</summary>
                <div class="text-xs text-charcoalLight mt-3 space-y-2 leading-relaxed">
                  <p><!-- TODO: far verificare il regolamento della ruota a premi con un commercialista prima della pubblicazione. --></p>
                  <ul id="wheel-probabilities-list" class="list-disc pl-5 space-y-1"></ul>
                  <p>Codice valido ${Number(config.wheel.validityDays)} giorni dall'estrazione; verifica tramite screenshot del Mi Piace su WhatsApp al numero ${escapeHtml(config.whatsapp.display)}.</p>
                </div>
              </details>
            </div>
          </div>
        </div>
      </section>
    </main>

    <footer class="bg-charcoal text-ivory pt-14 pb-10">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 pb-10 border-b border-ivory/15 text-sm">
          <div class="space-y-3">
            ${renderLogoSvg("footer")}
            <p class="text-ivory/80 leading-relaxed">
              Creazioni personalizzate con plotter e vinile termoadesivo.
            </p>
            <p class="text-ivory/80">${escapeHtml(config.business.legalName)}</p>
            <p class="text-ivory/80">${escapeHtml(config.business.vatNumber)}</p>
            <p class="text-ivory/80">${escapeHtml(config.business.address)}</p>
          </div>

          <div class="space-y-2">
            <h2 class="text-xl font-semibold text-ivory">Collezioni</h2>
            <ul class="space-y-1.5 text-ivory/80">
              <li><a href="#catalogo" data-action="filter-category" data-filter="sposi" class="hover:text-goldLight">Sposi &amp; Eventi</a></li>
              <li><a href="#catalogo" data-action="filter-category" data-filter="bimbi" class="hover:text-goldLight">Nascita &amp; Bimbi</a></li>
              <li><a href="#catalogo" data-action="filter-category" data-filter="natale" class="hover:text-goldLight">Natale &amp; Feste</a></li>
            </ul>
          </div>

          <div class="space-y-2">
            <h2 class="text-xl font-semibold text-ivory">Informazioni e Legale</h2>
            <ul class="space-y-1.5 text-ivory/80">
              <li><a href="/privacy.html" class="hover:text-goldLight">Privacy Policy</a></li>
              <li><a href="/cookie.html" class="hover:text-goldLight">Cookie Policy</a></li>
              <li><a href="/termini.html" class="hover:text-goldLight">Termini di vendita e recesso</a></li>
              <li><a href="/spedizioni-resi.html" class="hover:text-goldLight">Spedizioni e resi</a></li>
            </ul>
          </div>

          <div class="space-y-2">
            <h2 class="text-xl font-semibold text-ivory">Contatti e Social</h2>
            <ul class="space-y-1.5 text-ivory/80">
              <li><a href="${escapeHtml(waDefaultHref)}" target="_blank" rel="noopener noreferrer" class="hover:text-goldLight">WhatsApp: ${escapeHtml(config.whatsapp.display)}</a></li>
              <li><a href="${escapeHtml(config.social.instagramUrl)}" target="_blank" rel="noopener noreferrer" class="hover:text-goldLight">Instagram: ${escapeHtml(config.social.instagramHandle)}</a></li>
              <li><a href="${escapeHtml(config.social.tiktokUrl)}" target="_blank" rel="noopener noreferrer" class="hover:text-goldLight">TikTok: ${escapeHtml(config.social.tiktokHandle)}</a></li>
              <li><a href="${escapeHtml(config.social.ebayUrl)}" target="_blank" rel="noopener noreferrer" class="hover:text-goldLight">${escapeHtml(config.social.ebayLabel)}</a></li>
              <!-- TODO: inserire email di contatto quando disponibile -->
            </ul>
          </div>
        </div>

        <div class="pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-ivory/75">
          <p>© <span id="footer-year">2026</span> ${escapeHtml(config.siteName)} — ${escapeHtml(config.business.address)}.</p>
          <p>Font ospitati in locale in /assets/fonts/.</p>
        </div>
      </div>
    </footer>
  </div>

  <!-- Modale Personalizzazione -->
  <div id="customizer-modal" role="dialog" aria-modal="true" aria-labelledby="customizer-title" class="fixed inset-0 z-50 hidden items-center justify-center p-4 bg-charcoal/60">
    <div class="bg-ivory w-full max-w-3xl rounded-3xl border border-sand shadow-lg overflow-hidden max-h-[90vh] flex flex-col">
      <div class="px-6 py-4 bg-white border-b border-sand flex items-center justify-between">
        <h2 id="customizer-title" class="text-2xl font-semibold text-charcoal">Personalizza creazione</h2>
        <button type="button" id="customizer-close-btn" data-action="close-customizer" aria-label="Chiudi modale di personalizzazione" class="px-3 py-1.5 rounded-full bg-sandLight text-charcoal text-xs font-semibold cursor-pointer">
          Chiudi
        </button>
      </div>

      <form id="customizer-form" class="p-6 overflow-y-auto space-y-4">
        <div class="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
          <div class="md:col-span-5 space-y-3">
            <div id="customizer-main-photo" class="aspect-[4/5] rounded-2xl overflow-hidden bg-sandLight border border-sand"></div>
            <div id="customizer-thumbnails" role="group" aria-label="Miniature galleria prodotto" class="flex flex-wrap gap-2"></div>
          </div>

          <div class="md:col-span-7 space-y-4">
            <div>
              <p id="customizer-product-name" class="text-xl font-semibold text-charcoal"></p>
              <p id="customizer-product-price" class="text-base font-bold text-goldDark"></p>
              <p id="customizer-product-fabric" class="text-xs text-charcoalLight mt-1"></p>
            </div>

            <div>
              <label id="customizer-text-label" for="customizer-text-input" class="block text-xs font-semibold uppercase tracking-wider text-charcoal mb-1.5">
                Nome o frase da realizzare *
              </label>
              <input type="text" id="customizer-text-input" required maxlength="60" class="w-full px-4 py-2.5 rounded-xl bg-white border border-sand focus:border-goldDark focus:outline-none text-sm text-charcoal">
            </div>

            <div>
              <p class="text-xs font-semibold uppercase tracking-wider text-charcoal mb-2">
                Colore vinile termoadesivo: <span id="customizer-vinyl-label" class="text-goldDark"></span>
              </p>
              <div id="customizer-vinyl-swatches" class="flex flex-wrap gap-2"></div>
            </div>

            <div id="customizer-variant-group">
              <label id="customizer-variant-label" for="customizer-variant-select" class="block text-xs font-semibold uppercase tracking-wider text-charcoal mb-1.5">
                Variante / Taglia
              </label>
              <select id="customizer-variant-select" class="w-full px-4 py-2.5 rounded-xl bg-white border border-sand focus:border-goldDark focus:outline-none text-sm text-charcoal"></select>
            </div>

            <div id="customizer-size-guide-wrap" class="hidden overflow-x-auto rounded-2xl border border-sand bg-white">
              <table class="w-full text-left text-xs text-charcoal">
                <thead class="bg-sandLight border-b border-sand">
                  <tr>
                    <th class="py-2 px-3 font-semibold">Taglia</th>
                    <th class="py-2 px-3 font-semibold">Petto (misura del capo)</th>
                    <th class="py-2 px-3 font-semibold">Lunghezza capo</th>
                  </tr>
                </thead>
                <tbody id="customizer-size-guide-body" class="divide-y divide-sand"></tbody>
              </table>
            </div>

            <div id="customizer-dedication-group" class="hidden">
              <label for="customizer-dedication-input" class="block text-xs font-semibold uppercase tracking-wider text-charcoal mb-1.5">
                Dedica interna
              </label>
              <textarea id="customizer-dedication-input" rows="2" maxlength="200" class="w-full px-4 py-2.5 rounded-xl bg-white border border-sand focus:border-goldDark focus:outline-none text-sm text-charcoal"></textarea>
            </div>

            <div>
              <label for="customizer-notes-input" class="block text-xs font-semibold uppercase tracking-wider text-charcoal mb-1.5">
                Note aggiuntive
              </label>
              <textarea id="customizer-notes-input" rows="2" maxlength="300" class="w-full px-4 py-2.5 rounded-xl bg-white border border-sand focus:border-goldDark focus:outline-none text-sm text-charcoal"></textarea>
            </div>

            <div class="flex flex-col sm:flex-row gap-3 pt-2">
              <button type="submit" class="flex-1 py-3 px-5 rounded-full bg-charcoal text-ivory hover:bg-goldDark text-sm font-semibold transition cursor-pointer">
                Aggiungi al riepilogo
              </button>
              <button type="button" id="customizer-wa-direct-btn" data-action="order-single-whatsapp" class="flex-1 py-3 px-5 rounded-full bg-whatsappGreen hover:bg-whatsappHover text-white text-sm font-semibold transition cursor-pointer">
                Ordina su WhatsApp
              </button>
            </div>
          </div>
        </div>
      </form>
    </div>
  </div>

  <!-- Drawer Riepilogo Ordine -->
  <div id="cart-drawer" role="dialog" aria-modal="true" aria-labelledby="cart-title" class="fixed inset-0 z-50 hidden justify-end bg-charcoal/60">
    <div class="bg-ivory w-full max-w-md h-full border-l border-sand flex flex-col justify-between animate-slide-left">
      <div class="px-6 py-4 bg-white border-b border-sand flex items-center justify-between">
        <h2 id="cart-title" class="text-2xl font-semibold text-charcoal">Riepilogo ordine</h2>
        <button type="button" id="cart-close-btn" data-action="close-cart" aria-label="Chiudi riepilogo ordine" class="px-3 py-1.5 rounded-full bg-sandLight text-charcoal text-xs font-semibold cursor-pointer">
          Chiudi
        </button>
      </div>

      <div id="cart-items-list" class="flex-1 overflow-y-auto p-6 space-y-4"></div>

      <div id="cart-footer" class="p-6 bg-white border-t border-sand space-y-4">
        <div id="cart-reward-summary" class="hidden p-3 rounded-xl bg-ivory border border-goldDark text-xs text-charcoal"></div>
        <div class="flex items-center justify-between text-base font-bold text-charcoal">
          <span>Totale articoli</span>
          <span id="cart-total-display">€ 0,00</span>
        </div>
        <button type="button" id="cart-send-wa-btn" data-action="checkout-whatsapp" class="w-full py-3.5 px-5 rounded-full bg-whatsappGreen hover:bg-whatsappHover text-white text-sm font-semibold transition cursor-pointer">
          Invia riepilogo su WhatsApp
        </button>
      </div>
    </div>
  </div>

  <!-- Pulsante WhatsApp Fisso + Toast Centrato -->
  <a href="${escapeHtml(waDefaultHref)}" target="_blank" rel="noopener noreferrer" aria-label="Contatta ${escapeHtml(config.siteName)} su WhatsApp" class="fixed bottom-5 right-5 z-30 px-4 py-3 rounded-full bg-whatsappGreen hover:bg-whatsappHover text-white text-xs font-semibold shadow-sm">
    WhatsApp
  </a>

  <div id="toast-bar" role="status" aria-live="polite" class="fixed bottom-20 inset-x-0 mx-auto w-fit max-w-[92vw] z-50 hidden px-5 py-3 rounded-full bg-charcoal text-ivory text-sm font-medium border border-gold shadow-sm">
    <span id="toast-text"></span>
  </div>
</body>
</html>
`;
}

function buildProductPageHtml(config, data, product) {
  const baseUrl = String(config.siteUrl || "https://moonlabcreazioni.it").replace(/\/+$/, "");
  const pageUrl = `${baseUrl}/prodotti/${product.slug}.html`;
  const firstPhoto = (product.gallery && product.gallery[0]) || null;
  const ogImgRel = firstPhoto && firstPhoto.src ? firstPhoto.src : config.defaultOgImage;
  const ogImgAbs = `${baseUrl}${ogImgRel.startsWith("/") ? "" : "/"}${ogImgRel}`;
  const waHref = buildWhatsAppUrl(
    config.whatsapp.baseUrl,
    `Ciao ${config.siteName}! Vorrei ordinare "${product.title}" (${formatEuro(product.price)}).`
  );

  const productJsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.title,
    sku: product.sku,
    description: product.description,
    image: [ogImgAbs],
    url: pageUrl,
    offers: {
      "@type": "Offer",
      price: Number(product.price).toFixed(2),
      priceCurrency: product.priceCurrency || "EUR",
      availability: product.availability || "https://schema.org/PreOrder",
      url: pageUrl
    }
  };

  const thumbnailsHtml = (product.gallery || [])
    .map(
      (item, idx) =>
        `<button type="button" data-action="select-gallery-thumb" data-thumb-index="${idx}" aria-pressed="${idx === 0 ? "true" : "false"}" aria-label="Mostra immagine ${idx + 1}: ${escapeHtml(item.alt)}" class="w-16 h-20 rounded-xl overflow-hidden border-2 ${idx === 0 ? "border-charcoal" : "border-sand"} bg-sandLight cursor-pointer">
          <img src="${escapeHtml(item.src)}" alt="${escapeHtml(item.alt)}" width="120" height="150" loading="lazy" class="w-full h-full object-cover">
        </button>`
    )
    .join("\n");

  const sizeGuideHtml = product.hasKimonoSizeGuide
    ? `<div class="mt-6 overflow-x-auto rounded-2xl border border-sand bg-white">
        <table class="w-full text-left text-xs text-charcoal">
          <thead class="bg-sandLight border-b border-sand">
            <tr>
              <th class="py-2.5 px-3 font-semibold">Taglia</th>
              <th class="py-2.5 px-3 font-semibold">Petto (misura del capo)</th>
              <th class="py-2.5 px-3 font-semibold">Lunghezza capo</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-sand">
            <tr><td class="py-2 px-3 font-semibold">S</td><td class="py-2 px-3">108 cm</td><td class="py-2 px-3">86 cm</td></tr>
            <tr><td class="py-2 px-3 font-semibold">M</td><td class="py-2 px-3">114 cm</td><td class="py-2 px-3">87 cm</td></tr>
            <tr><td class="py-2 px-3 font-semibold">L</td><td class="py-2 px-3">118 cm</td><td class="py-2 px-3">88 cm</td></tr>
            <tr><td class="py-2 px-3 font-semibold">XL</td><td class="py-2 px-3">124 cm</td><td class="py-2 px-3">89 cm</td></tr>
            <tr><td class="py-2 px-3 font-semibold">XXL</td><td class="py-2 px-3">134 cm</td><td class="py-2 px-3">90 cm</td></tr>
          </tbody>
        </table>
      </div>`
    : "";

  const titleTag = `${product.title} | ${config.siteName}`;
  const metaDesc = product.description.slice(0, 155);

  return `<!DOCTYPE html>
<html lang="it">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${escapeHtml(titleTag)}</title>
  <meta name="description" content="${escapeHtml(metaDesc)}">
  <meta name="robots" content="index, follow">
  <meta name="theme-color" content="${escapeHtml(config.themeColor)}">
  <link rel="canonical" href="${escapeHtml(pageUrl)}">
  <link rel="icon" href="/img/placeholder-product.svg" type="image/svg+xml">

  <meta property="og:type" content="product">
  <meta property="og:locale" content="it_IT">
  <meta property="og:site_name" content="${escapeHtml(config.siteName)}">
  <meta property="og:title" content="${escapeHtml(titleTag)}">
  <meta property="og:description" content="${escapeHtml(metaDesc)}">
  <meta property="og:url" content="${escapeHtml(pageUrl)}">
  <meta property="og:image" content="${escapeHtml(ogImgAbs)}">

  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="${escapeHtml(titleTag)}">
  <meta name="twitter:description" content="${escapeHtml(metaDesc)}">
  <meta name="twitter:image" content="${escapeHtml(ogImgAbs)}">

  <link rel="stylesheet" href="/assets/css/site.css">

  <script type="application/ld+json">
${JSON.stringify(productJsonLd, null, 2)}
  </script>

  <script src="/assets/js/config.js" defer></script>
  <script src="/assets/js/ui.js" defer></script>
  <script src="/assets/js/customizer.js" defer></script>
  <script src="/assets/js/cart.js" defer></script>
</head>
<body class="bg-ivory text-charcoal antialiased" data-page-product-id="${escapeHtml(product.id)}">
  <div id="app-shell">
    <header class="w-full bg-ivory border-b border-sand">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between gap-4">
        <a href="/" class="flex items-center" aria-label="${escapeHtml(config.siteName)} — Home">
          ${renderLogoSvg("header")}
        </a>
        <div class="flex items-center gap-3">
          <a href="/#catalogo" class="text-sm font-medium text-charcoal hover:text-goldDark">Catalogo</a>
          <button type="button" data-action="open-cart" class="px-4 py-2 rounded-full bg-sandLight text-charcoal text-xs font-semibold cursor-pointer">
            Riepilogo (<span id="cart-badge">0</span>)
          </button>
        </div>
      </div>
    </header>

    <main class="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-16">
      <nav aria-label="Percorso" class="text-xs text-charcoalLight mb-6">
        <a href="/" class="hover:underline">Home</a> /
        <a href="/#catalogo" class="hover:underline">${escapeHtml(product.categoryLabel)}</a> /
        <span class="text-charcoal font-semibold">${escapeHtml(product.title)}</span>
      </nav>

      <div class="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
        <div class="lg:col-span-6 space-y-3">
          <div id="product-detail-main-photo" class="aspect-[4/5] rounded-3xl overflow-hidden bg-sandLight border border-sand">
            ${renderProductPicture(product, firstPhoto, true)}
          </div>
          <div id="product-detail-thumbs" class="flex flex-wrap gap-2.5">
            ${thumbnailsHtml}
          </div>
        </div>

        <div class="lg:col-span-6 space-y-5">
          <span class="inline-block px-3.5 py-1 rounded-full bg-sandLight border border-sand text-xs font-semibold text-goldDark">
            ${escapeHtml(product.badge)}
          </span>
          <h1 class="text-3xl sm:text-5xl font-semibold text-charcoal leading-tight">${escapeHtml(product.title)}</h1>
          <p class="text-2xl font-bold text-charcoal">${escapeHtml(formatEuro(product.price))}</p>
          <p class="text-sm text-charcoalLight leading-relaxed">${escapeHtml(product.description)}</p>
          <p class="text-xs text-charcoal bg-white p-3.5 rounded-2xl border border-sand">
            <strong>Materiali / Composizione:</strong> ${escapeHtml(product.fabricComposition)}
          </p>
          <p class="text-xs text-charcoalLight">
            Consegna indicativa in 48–72 ore lavorative dalla spedizione; costi, tempi esatti e pagamenti vengono confermati su WhatsApp.
          </p>

          ${sizeGuideHtml}

          <div class="flex flex-col sm:flex-row gap-3 pt-2">
            <button type="button" data-action="open-customizer" data-product-id="${escapeHtml(product.id)}" class="flex-1 py-3.5 px-6 rounded-full bg-charcoal text-ivory hover:bg-goldDark text-sm font-semibold transition cursor-pointer">
              Personalizza e aggiungi
            </button>
            <a href="${escapeHtml(waHref)}" target="_blank" rel="noopener noreferrer" class="flex-1 py-3.5 px-6 rounded-full bg-whatsappGreen hover:bg-whatsappHover text-white text-sm font-semibold text-center transition">
              Ordina su WhatsApp
            </a>
          </div>
        </div>
      </div>
    </main>

    <footer class="bg-charcoal text-ivory py-10">
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-ivory/80">
        <p>© <span id="footer-year">2026</span> ${escapeHtml(config.siteName)} — ${escapeHtml(config.business.address)} — SKU ${escapeHtml(product.sku)}</p>
        <div class="flex gap-4">
          <a href="/privacy.html" class="hover:text-goldLight">Privacy</a>
          <a href="/termini.html" class="hover:text-goldLight">Termini</a>
          <a href="/spedizioni-resi.html" class="hover:text-goldLight">Spedizioni e resi</a>
        </div>
      </div>
    </footer>
  </div>

  <!-- Modale Personalizzazione e Drawer Carrello condivisi -->
  <div id="customizer-modal" role="dialog" aria-modal="true" aria-labelledby="customizer-title" class="fixed inset-0 z-50 hidden items-center justify-center p-4 bg-charcoal/60">
    <div class="bg-ivory w-full max-w-3xl rounded-3xl border border-sand shadow-lg overflow-hidden max-h-[90vh] flex flex-col">
      <div class="px-6 py-4 bg-white border-b border-sand flex items-center justify-between">
        <h2 id="customizer-title" class="text-2xl font-semibold text-charcoal">Personalizza creazione</h2>
        <button type="button" id="customizer-close-btn" data-action="close-customizer" aria-label="Chiudi modale di personalizzazione" class="px-3 py-1.5 rounded-full bg-sandLight text-charcoal text-xs font-semibold cursor-pointer">Chiudi</button>
      </div>
      <form id="customizer-form" class="p-6 overflow-y-auto space-y-4">
        <div class="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
          <div class="md:col-span-5 space-y-3">
            <div id="customizer-main-photo" class="aspect-[4/5] rounded-2xl overflow-hidden bg-sandLight border border-sand"></div>
            <div id="customizer-thumbnails" class="flex flex-wrap gap-2"></div>
          </div>
          <div class="md:col-span-7 space-y-4">
            <div>
              <p id="customizer-product-name" class="text-xl font-semibold text-charcoal"></p>
              <p id="customizer-product-price" class="text-base font-bold text-goldDark"></p>
              <p id="customizer-product-fabric" class="text-xs text-charcoalLight mt-1"></p>
            </div>
            <div>
              <label id="customizer-text-label" for="customizer-text-input" class="block text-xs font-semibold uppercase tracking-wider text-charcoal mb-1.5">Nome o frase da realizzare *</label>
              <input type="text" id="customizer-text-input" required maxlength="60" class="w-full px-4 py-2.5 rounded-xl bg-white border border-sand focus:border-goldDark focus:outline-none text-sm text-charcoal">
            </div>
            <div>
              <p class="text-xs font-semibold uppercase tracking-wider text-charcoal mb-2">Colore vinile termoadesivo: <span id="customizer-vinyl-label" class="text-goldDark"></span></p>
              <div id="customizer-vinyl-swatches" class="flex flex-wrap gap-2"></div>
            </div>
            <div id="customizer-variant-group">
              <label id="customizer-variant-label" for="customizer-variant-select" class="block text-xs font-semibold uppercase tracking-wider text-charcoal mb-1.5">Variante / Taglia</label>
              <select id="customizer-variant-select" class="w-full px-4 py-2.5 rounded-xl bg-white border border-sand focus:border-goldDark focus:outline-none text-sm text-charcoal"></select>
            </div>
            <div id="customizer-size-guide-wrap" class="hidden overflow-x-auto rounded-2xl border border-sand bg-white">
              <table class="w-full text-left text-xs text-charcoal">
                <thead class="bg-sandLight border-b border-sand">
                  <tr>
                    <th class="py-2 px-3 font-semibold">Taglia</th>
                    <th class="py-2 px-3 font-semibold">Petto (misura del capo)</th>
                    <th class="py-2 px-3 font-semibold">Lunghezza capo</th>
                  </tr>
                </thead>
                <tbody id="customizer-size-guide-body" class="divide-y divide-sand"></tbody>
              </table>
            </div>
            <div id="customizer-dedication-group" class="hidden">
              <label for="customizer-dedication-input" class="block text-xs font-semibold uppercase tracking-wider text-charcoal mb-1.5">Dedica interna</label>
              <textarea id="customizer-dedication-input" rows="2" maxlength="200" class="w-full px-4 py-2.5 rounded-xl bg-white border border-sand focus:border-goldDark focus:outline-none text-sm text-charcoal"></textarea>
            </div>
            <div>
              <label for="customizer-notes-input" class="block text-xs font-semibold uppercase tracking-wider text-charcoal mb-1.5">Note aggiuntive</label>
              <textarea id="customizer-notes-input" rows="2" maxlength="300" class="w-full px-4 py-2.5 rounded-xl bg-white border border-sand focus:border-goldDark focus:outline-none text-sm text-charcoal"></textarea>
            </div>
            <div class="flex flex-col sm:flex-row gap-3 pt-2">
              <button type="submit" class="flex-1 py-3 px-5 rounded-full bg-charcoal text-ivory hover:bg-goldDark text-sm font-semibold transition cursor-pointer">Aggiungi al riepilogo</button>
              <button type="button" id="customizer-wa-direct-btn" data-action="order-single-whatsapp" class="flex-1 py-3 px-5 rounded-full bg-whatsappGreen hover:bg-whatsappHover text-white text-sm font-semibold transition cursor-pointer">Ordina su WhatsApp</button>
            </div>
          </div>
        </div>
      </form>
    </div>
  </div>

  <div id="cart-drawer" role="dialog" aria-modal="true" aria-labelledby="cart-title" class="fixed inset-0 z-50 hidden justify-end bg-charcoal/60">
    <div class="bg-ivory w-full max-w-md h-full border-l border-sand flex flex-col justify-between animate-slide-left">
      <div class="px-6 py-4 bg-white border-b border-sand flex items-center justify-between">
        <h2 id="cart-title" class="text-2xl font-semibold text-charcoal">Riepilogo ordine</h2>
        <button type="button" id="cart-close-btn" data-action="close-cart" aria-label="Chiudi riepilogo ordine" class="px-3 py-1.5 rounded-full bg-sandLight text-charcoal text-xs font-semibold cursor-pointer">Chiudi</button>
      </div>
      <div id="cart-items-list" class="flex-1 overflow-y-auto p-6 space-y-4"></div>
      <div id="cart-footer" class="p-6 bg-white border-t border-sand space-y-4">
        <div id="cart-reward-summary" class="hidden p-3 rounded-xl bg-ivory border border-goldDark text-xs text-charcoal"></div>
        <div class="flex items-center justify-between text-base font-bold text-charcoal">
          <span>Totale articoli</span>
          <span id="cart-total-display">€ 0,00</span>
        </div>
        <button type="button" id="cart-send-wa-btn" data-action="checkout-whatsapp" class="w-full py-3.5 px-5 rounded-full bg-whatsappGreen hover:bg-whatsappHover text-white text-sm font-semibold transition cursor-pointer">Invia riepilogo su WhatsApp</button>
      </div>
    </div>
  </div>

  <div id="toast-bar" role="status" aria-live="polite" class="fixed bottom-20 inset-x-0 mx-auto w-fit max-w-[92vw] z-50 hidden px-5 py-3 rounded-full bg-charcoal text-ivory text-sm font-medium border border-gold shadow-sm">
    <span id="toast-text"></span>
  </div>
</body>
</html>
`;
}

function buildSitemapXml(config, products) {
  const baseUrl = String(config.siteUrl || "https://moonlabcreazioni.it").replace(/\/+$/, "");
  const urls = [
    `${baseUrl}/`,
    `${baseUrl}/privacy.html`,
    `${baseUrl}/cookie.html`,
    `${baseUrl}/termini.html`,
    `${baseUrl}/spedizioni-resi.html`,
    ...products.map((p) => `${baseUrl}/prodotti/${p.slug}.html`)
  ];

  const itemsXml = urls
    .map((loc) => `  <url>\n    <loc>${escapeHtml(loc)}</loc>\n  </url>`)
    .join("\n");

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${itemsXml}
</urlset>
`;
}

function buildRobotsTxt(config) {
  const baseUrl = String(config.siteUrl || "https://moonlabcreazioni.it").replace(/\/+$/, "");
  return `User-agent: *
Allow: /

Sitemap: ${baseUrl}/sitemap.xml
`;
}

function runBuild() {
  const config = loadConfig(CONFIG_PATH);
  const rawData = JSON.parse(fs.readFileSync(DATA_PATH, "utf8"));
  const data = {
    categories: Array.isArray(rawData.categories) ? rawData.categories : [],
    products: Array.isArray(rawData.products) ? rawData.products : []
  };

  fs.mkdirSync(PRODOTTI_DIR, { recursive: true });
  fs.mkdirSync(IMG_DIR, { recursive: true });

  const indexHtml = buildIndexHtml(config, data);
  fs.writeFileSync(path.join(ROOT_DIR, "index.html"), indexHtml, "utf8");

  for (const product of data.products) {
    const prodHtml = buildProductPageHtml(config, data, product);
    fs.writeFileSync(path.join(PRODOTTI_DIR, `${product.slug}.html`), prodHtml, "utf8");
  }

  fs.writeFileSync(path.join(ROOT_DIR, "sitemap.xml"), buildSitemapXml(config, data.products), "utf8");
  fs.writeFileSync(path.join(ROOT_DIR, "robots.txt"), buildRobotsTxt(config), "utf8");

  console.log(`Build completato: index.html + ${data.products.length} pagine prodotto + sitemap.xml + robots.txt`);
}

runBuild();
