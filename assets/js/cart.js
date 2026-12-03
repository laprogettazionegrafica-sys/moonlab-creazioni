(function (window, document) {
  "use strict";

  const CART_STORAGE_KEY = "moonlab_cart_items_v1";
  let cartItems = [];

  function formatEuro(amount) {
    if (window.MOONLAB_UI && typeof window.MOONLAB_UI.formatEuro === "function") {
      return window.MOONLAB_UI.formatEuro(amount);
    }
    const num = Number(amount);
    if (!Number.isFinite(num)) {
      return "€ 0,00";
    }
    return "€ " + num.toFixed(2).replace(".", ",");
  }

  function loadCartFromStorage() {
    try {
      const raw = window.localStorage.getItem(CART_STORAGE_KEY);
      if (!raw) {
        cartItems = [];
        return;
      }
      const parsed = JSON.parse(raw);
      cartItems = Array.isArray(parsed) ? parsed : [];
    } catch (e) {
      cartItems = [];
    }
  }

  function saveCartToStorage() {
    try {
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cartItems));
    } catch (e) {
      // Ignora errori quota storage
    }
  }

  function getActiveWheelReward() {
    const cfg = window.MOONLAB_CONFIG || {};
    const wheelCfg = cfg.wheel || {};
    const storageKey = wheelCfg.storageKey || "moonlab_wheel_reward_v1";

    try {
      const raw = window.localStorage.getItem(storageKey);
      if (!raw) {
        return null;
      }
      const reward = JSON.parse(raw);
      if (!reward || !reward.segmentId || !reward.code) {
        return null;
      }
      if (reward.expiresAt && Number(reward.expiresAt) < Date.now()) {
        return null;
      }
      return reward;
    } catch (e) {
      return null;
    }
  }

  function calculateTotals() {
    const subtotal = cartItems.reduce(function (sum, item) {
      return sum + Number(item.price || 0) * Number(item.quantity || 1);
    }, 0);

    const totalUnits = cartItems.reduce(function (sum, item) {
      return sum + Number(item.quantity || 1);
    }, 0);

    const reward = getActiveWheelReward();
    let discountAmount = 0;
    let rewardNote = "";

    if (reward && subtotal > 0) {
      const id = reward.segmentId;
      if (id === "discount-5") {
        discountAmount = subtotal * 0.05;
        rewardNote = `Codice ${reward.code} (${reward.label}): -${formatEuro(discountAmount)}`;
      } else if (id === "discount-10") {
        discountAmount = subtotal * 0.10;
        rewardNote = `Codice ${reward.code} (${reward.label}): -${formatEuro(discountAmount)}`;
      } else if (id === "discount-15") {
        discountAmount = subtotal * 0.15;
        rewardNote = `Codice ${reward.code} (${reward.label}): -${formatEuro(discountAmount)}`;
      } else if (id === "b3g2-cheapest") {
        if (totalUnits >= 3) {
          const unitPrices = [];
          cartItems.forEach(function (item) {
            const qty = Math.max(1, Number(item.quantity || 1));
            for (let i = 0; i < qty; i += 1) {
              unitPrices.push(Number(item.price || 0));
            }
          });
          unitPrices.sort(function (a, b) {
            return a - b;
          });
          discountAmount = unitPrices[0] || 0;
          rewardNote = `Codice ${reward.code} (${reward.label}): -${formatEuro(discountAmount)}`;
        } else {
          rewardNote = `Codice ${reward.code} attivo: aggiungi almeno 3 articoli per ottenere il meno caro in omaggio.`;
        }
      } else if (id === "fixed-3euro") {
        if (subtotal >= 15) {
          discountAmount = 3;
          rewardNote = `Codice ${reward.code} (${reward.label}): -${formatEuro(discountAmount)}`;
        } else {
          rewardNote = `Codice ${reward.code} attivo: valido su ordine minimo di € 15,00 (spedizione esclusa).`;
        }
      } else if (id === "shipping-30") {
        rewardNote = `Codice ${reward.code} (${reward.label}): verrà applicato alle spese di spedizione su WhatsApp.`;
      }
    }

    const finalTotal = Math.max(0, subtotal - discountAmount);
    return {
      subtotal: subtotal,
      discountAmount: discountAmount,
      finalTotal: finalTotal,
      totalUnits: totalUnits,
      reward: reward,
      rewardNote: rewardNote
    };
  }

  function updateCartBadge() {
    const totalUnits = cartItems.reduce(function (sum, item) {
      return sum + Number(item.quantity || 1);
    }, 0);

    const badges = document.querySelectorAll("#cart-badge");
    badges.forEach(function (badge) {
      badge.textContent = String(totalUnits);
    });
  }

  function renderCartDrawer() {
    const listEl = document.getElementById("cart-items-list");
    const totalEl = document.getElementById("cart-total-display");
    const rewardBox = document.getElementById("cart-reward-summary");
    const sendBtn = document.getElementById("cart-send-wa-btn");

    updateCartBadge();

    if (!listEl) {
      return;
    }

    listEl.textContent = "";

    if (cartItems.length === 0) {
      const emptyWrap = document.createElement("div");
      emptyWrap.className = "text-center py-12 px-4 space-y-2";

      const emptyTitle = document.createElement("p");
      emptyTitle.className = "text-base font-semibold text-charcoal";
      emptyTitle.textContent = "Il tuo riepilogo ordine è vuoto";

      const emptySub = document.createElement("p");
      emptySub.className = "text-xs text-charcoalLight";
      emptySub.textContent = "Scegli una creazione dal catalogo e clicca su Personalizza per aggiungerla qui.";

      emptyWrap.appendChild(emptyTitle);
      emptyWrap.appendChild(emptySub);
      listEl.appendChild(emptyWrap);

      if (totalEl) {
        totalEl.textContent = "€ 0,00";
      }
      if (rewardBox) {
        rewardBox.classList.add("hidden");
        rewardBox.textContent = "";
      }
      if (sendBtn) {
        sendBtn.disabled = true;
        sendBtn.classList.add("opacity-50", "cursor-not-allowed");
      }
      return;
    }

    if (sendBtn) {
      sendBtn.disabled = false;
      sendBtn.classList.remove("opacity-50", "cursor-not-allowed");
    }

    cartItems.forEach(function (item, index) {
      const card = document.createElement("article");
      card.className = "p-4 rounded-2xl bg-white border border-sand space-y-2.5";

      const topRow = document.createElement("div");
      topRow.className = "flex items-start justify-between gap-3";

      const infoCol = document.createElement("div");
      infoCol.className = "min-w-0 flex-1";

      const titleEl = document.createElement("h3");
      titleEl.className = "text-base font-semibold text-charcoal leading-snug";
      titleEl.textContent = item.title;

      const textLine = document.createElement("p");
      textLine.className = "text-xs text-charcoal mt-1";
      textLine.textContent = 'Scritta: "' + item.customText + '"';

      const colorLine = document.createElement("p");
      colorLine.className = "text-xs text-charcoalLight";
      colorLine.textContent = "Colore vinile: " + item.vinylColor;

      infoCol.appendChild(titleEl);
      infoCol.appendChild(textLine);
      infoCol.appendChild(colorLine);

      if (item.variant) {
        const variantLine = document.createElement("p");
        variantLine.className = "text-xs text-charcoalLight";
        variantLine.textContent = "Variante: " + item.variant;
        infoCol.appendChild(variantLine);
      }

      if (item.dedication) {
        const dedLine = document.createElement("p");
        dedLine.className = "text-xs text-charcoalLight";
        dedLine.textContent = 'Dedica: "' + item.dedication + '"';
        infoCol.appendChild(dedLine);
      }

      if (item.notes) {
        const notesLine = document.createElement("p");
        notesLine.className = "text-xs text-charcoalLight";
        notesLine.textContent = "Note: " + item.notes;
        infoCol.appendChild(notesLine);
      }

      const removeBtn = document.createElement("button");
      removeBtn.type = "button";
      removeBtn.setAttribute("data-action", "cart-remove-item");
      removeBtn.setAttribute("data-item-index", String(index));
      removeBtn.setAttribute("aria-label", "Rimuovi " + item.title + " dal riepilogo");
      removeBtn.className = "text-xs font-semibold text-charcoalLight hover:text-charcoal px-2 py-1 rounded-lg bg-sandLight cursor-pointer shrink-0";
      removeBtn.textContent = "Rimuovi";

      topRow.appendChild(infoCol);
      topRow.appendChild(removeBtn);

      const bottomRow = document.createElement("div");
      bottomRow.className = "flex items-center justify-between pt-2 border-t border-sand";

      const qtyControls = document.createElement("div");
      qtyControls.className = "inline-flex items-center gap-2";

      const decBtn = document.createElement("button");
      decBtn.type = "button";
      decBtn.setAttribute("data-action", "cart-dec-qty");
      decBtn.setAttribute("data-item-index", String(index));
      decBtn.setAttribute("aria-label", "Riduci quantità di " + item.title);
      decBtn.className = "w-7 h-7 rounded-full bg-sandLight text-charcoal font-bold text-xs flex items-center justify-center cursor-pointer";
      decBtn.textContent = "−";

      const qtyVal = document.createElement("span");
      qtyVal.className = "text-xs font-semibold text-charcoal min-w-5 text-center";
      qtyVal.textContent = String(item.quantity || 1);

      const incBtn = document.createElement("button");
      incBtn.type = "button";
      incBtn.setAttribute("data-action", "cart-inc-qty");
      incBtn.setAttribute("data-item-index", String(index));
      incBtn.setAttribute("aria-label", "Aumenta quantità di " + item.title);
      incBtn.className = "w-7 h-7 rounded-full bg-sandLight text-charcoal font-bold text-xs flex items-center justify-center cursor-pointer";
      incBtn.textContent = "+";

      qtyControls.appendChild(decBtn);
      qtyControls.appendChild(qtyVal);
      qtyControls.appendChild(incBtn);

      const rowSubtotal = document.createElement("span");
      rowSubtotal.className = "text-sm font-bold text-charcoal";
      rowSubtotal.textContent = formatEuro(Number(item.price || 0) * Number(item.quantity || 1));

      bottomRow.appendChild(qtyControls);
      bottomRow.appendChild(rowSubtotal);

      card.appendChild(topRow);
      card.appendChild(bottomRow);
      listEl.appendChild(card);
    });

    const totals = calculateTotals();
    if (totalEl) {
      totalEl.textContent = formatEuro(totals.finalTotal);
    }

    if (rewardBox) {
      if (totals.rewardNote) {
        rewardBox.textContent = totals.rewardNote;
        rewardBox.classList.remove("hidden");
      } else {
        rewardBox.textContent = "";
        rewardBox.classList.add("hidden");
      }
    }
  }

  function addItem(newItem) {
    if (!newItem || !newItem.productId) {
      return;
    }

    const existingIndex = cartItems.findIndex(function (item) {
      return (
        item.productId === newItem.productId &&
        item.customText === newItem.customText &&
        item.vinylColor === newItem.vinylColor &&
        item.variant === newItem.variant &&
        item.dedication === newItem.dedication &&
        item.notes === newItem.notes
      );
    });

    if (existingIndex !== -1) {
      cartItems[existingIndex].quantity = Number(cartItems[existingIndex].quantity || 1) + Number(newItem.quantity || 1);
    } else {
      cartItems.push({
        productId: newItem.productId,
        sku: newItem.sku || "",
        title: newItem.title || "",
        price: Number(newItem.price || 0),
        image: newItem.image || "/img/placeholder-product.svg",
        customText: newItem.customText || "",
        vinylColor: newItem.vinylColor || "",
        variant: newItem.variant || "",
        dedication: newItem.dedication || "",
        notes: newItem.notes || "",
        quantity: Math.max(1, Number(newItem.quantity || 1))
      });
    }

    saveCartToStorage();
    renderCartDrawer();
  }

  function updateItemQuantity(index, delta) {
    if (!cartItems[index]) {
      return;
    }
    const nextQty = Number(cartItems[index].quantity || 1) + delta;
    if (nextQty <= 0) {
      cartItems.splice(index, 1);
    } else {
      cartItems[index].quantity = nextQty;
    }
    saveCartToStorage();
    renderCartDrawer();
  }

  function removeItem(index) {
    if (!cartItems[index]) {
      return;
    }
    cartItems.splice(index, 1);
    saveCartToStorage();
    renderCartDrawer();
  }

  function openCart() {
    const drawerEl = document.getElementById("cart-drawer");
    if (!drawerEl) {
      return;
    }
    renderCartDrawer();
    if (window.MOONLAB_UI) {
      window.MOONLAB_UI.openDialog(drawerEl, {
        initialFocusSelector: "#cart-close-btn"
      });
    }
  }

  function closeCart() {
    const drawerEl = document.getElementById("cart-drawer");
    if (drawerEl && window.MOONLAB_UI) {
      window.MOONLAB_UI.closeDialog(drawerEl, false);
    }
  }

  function handleCheckoutWhatsApp() {
    if (cartItems.length === 0) {
      if (window.MOONLAB_UI) {
        window.MOONLAB_UI.showToast("Aggiungi almeno una creazione al riepilogo.");
      }
      return;
    }

    const cfg = window.MOONLAB_CONFIG || {};
    const siteName = cfg.siteName || "MoonLab Creazioni";
    const totals = calculateTotals();

    const lines = [
      `Ciao ${siteName}! Vorrei richiedere questo ordine personalizzato:`,
      ""
    ];

    cartItems.forEach(function (item, idx) {
      const qty = Number(item.quantity || 1);
      const rowTotal = formatEuro(Number(item.price || 0) * qty);
      lines.push(`${idx + 1}. ${item.title} (x${qty}) — ${rowTotal}`);
      lines.push(`   • Scritta: "${item.customText}"`);
      lines.push(`   • Colore vinile: ${item.vinylColor}`);
      if (item.variant) {
        lines.push(`   • Variante/Taglia: ${item.variant}`);
      }
      if (item.dedication) {
        lines.push(`   • Dedica interna: "${item.dedication}"`);
      }
      if (item.notes) {
        lines.push(`   • Note: ${item.notes}`);
      }
    });

    lines.push("");
    lines.push(`Subtotale articoli: ${formatEuro(totals.subtotal)}`);
    if (totals.reward) {
      lines.push(`Promozione ruota: ${totals.reward.label} (Codice: ${totals.reward.code})`);
      if (totals.discountAmount > 0) {
        lines.push(`Sconto applicato: -${formatEuro(totals.discountAmount)}`);
      }
    }
    lines.push(`Totale indicativo articoli (spedizione esclusa): ${formatEuro(totals.finalTotal)}`);

    const waUrl = window.MOONLAB_UI
      ? window.MOONLAB_UI.buildWhatsAppUrl(lines.join("\n"))
      : `https://wa.me/393513137973?text=${encodeURIComponent(lines.join("\n"))}`;

    window.open(waUrl, "_blank", "noopener,noreferrer");
  }

  function bindCartEvents() {
    loadCartFromStorage();
    renderCartDrawer();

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
      if (action === "open-cart") {
        event.preventDefault();
        openCart();
      } else if (action === "close-cart") {
        event.preventDefault();
        closeCart();
      } else if (action === "checkout-whatsapp") {
        event.preventDefault();
        handleCheckoutWhatsApp();
      } else if (action === "cart-inc-qty") {
        event.preventDefault();
        updateItemQuantity(Number(actionEl.getAttribute("data-item-index")), 1);
      } else if (action === "cart-dec-qty") {
        event.preventDefault();
        updateItemQuantity(Number(actionEl.getAttribute("data-item-index")), -1);
      } else if (action === "cart-remove-item") {
        event.preventDefault();
        removeItem(Number(actionEl.getAttribute("data-item-index")));
      }
    });
  }

  window.MOONLAB_CART = {
    addItem: addItem,
    openCart: openCart,
    closeCart: closeCart,
    renderCartDrawer: renderCartDrawer,
    calculateTotals: calculateTotals
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", bindCartEvents);
  } else {
    bindCartEvents();
  }
})(window, document);
