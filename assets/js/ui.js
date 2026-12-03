(function (window, document) {
  "use strict";

  const FOCUSABLE_SELECTOR = [
    "a[href]",
    "button:not([disabled])",
    "input:not([disabled]):not([type='hidden'])",
    "select:not([disabled])",
    "textarea:not([disabled])",
    "[tabindex]:not([tabindex='-1'])"
  ].join(", ");

  const dialogStack = [];
  let toastTimerId = null;

  function formatEuro(amount) {
    const num = Number(amount);
    if (!Number.isFinite(num)) {
      return "€ 0,00";
    }
    return "€ " + num.toFixed(2).replace(".", ",");
  }

  function buildWhatsAppUrl(message) {
    const cfg = window.MOONLAB_CONFIG || {};
    const wa = cfg.whatsapp || {};
    const baseUrl = String(wa.baseUrl || "https://wa.me/393513137973").replace(/\/+$/, "");
    const text = message || wa.defaultMessage || "";
    return `${baseUrl}?text=${encodeURIComponent(text)}`;
  }

  function showToast(message) {
    const bar = document.getElementById("toast-bar");
    const textEl = document.getElementById("toast-text");
    if (!bar || !textEl) {
      return;
    }

    textEl.textContent = String(message || "");
    bar.classList.remove("hidden");

    if (toastTimerId) {
      window.clearTimeout(toastTimerId);
    }
    toastTimerId = window.setTimeout(function () {
      bar.classList.add("hidden");
      toastTimerId = null;
    }, 3400);
  }

  function getFocusableElements(container) {
    if (!container) {
      return [];
    }
    return Array.from(container.querySelectorAll(FOCUSABLE_SELECTOR)).filter(function (el) {
      return el.offsetParent !== null || el.getClientRects().length > 0;
    });
  }

  function setBackgroundInert(isInert) {
    const shell = document.getElementById("app-shell");
    if (!shell) {
      return;
    }
    if (isInert) {
      shell.setAttribute("aria-hidden", "true");
      if ("inert" in shell) {
        shell.inert = true;
      }
    } else {
      shell.removeAttribute("aria-hidden");
      if ("inert" in shell) {
        shell.inert = false;
      }
    }
  }

  function openDialog(dialogEl, options) {
    if (!dialogEl) {
      return;
    }

    const opts = options || {};
    const triggerEl = document.activeElement instanceof HTMLElement ? document.activeElement : null;

    const existingIdx = dialogStack.findIndex(function (entry) {
      return entry.el === dialogEl;
    });
    if (existingIdx !== -1) {
      dialogStack.splice(existingIdx, 1);
    }

    dialogStack.push({
      el: dialogEl,
      trigger: triggerEl,
      onClose: typeof opts.onClose === "function" ? opts.onClose : null
    });

    dialogEl.classList.remove("hidden");
    dialogEl.classList.add("flex");
    dialogEl.setAttribute("aria-modal", "true");

    document.body.classList.add("overflow-hidden");
    setBackgroundInert(true);

    window.requestAnimationFrame(function () {
      const preferred = opts.initialFocusSelector
        ? dialogEl.querySelector(opts.initialFocusSelector)
        : null;
      const focusables = getFocusableElements(dialogEl);
      const target = preferred || focusables[0] || dialogEl;
      if (target && typeof target.focus === "function") {
        target.focus();
      }
    });
  }

  function closeDialog(dialogEl, skipCallback) {
    if (!dialogEl) {
      return;
    }

    const idx = dialogStack.findIndex(function (entry) {
      return entry.el === dialogEl;
    });

    let popped = null;
    if (idx !== -1) {
      popped = dialogStack.splice(idx, 1)[0];
    }

    dialogEl.classList.add("hidden");
    dialogEl.classList.remove("flex");

    if (dialogStack.length === 0) {
      document.body.classList.remove("overflow-hidden");
      setBackgroundInert(false);
    }

    if (!skipCallback && popped && popped.onClose) {
      popped.onClose();
    }

    const nextTop = dialogStack[dialogStack.length - 1];
    if (nextTop) {
      const focusables = getFocusableElements(nextTop.el);
      if (focusables[0]) {
        focusables[0].focus();
      }
    } else if (popped && popped.trigger && document.contains(popped.trigger)) {
      popped.trigger.focus();
    }
  }

  function handleGlobalKeydown(event) {
    if (dialogStack.length === 0) {
      return;
    }

    const topEntry = dialogStack[dialogStack.length - 1];
    const dialogEl = topEntry.el;

    if (event.key === "Escape") {
      event.preventDefault();
      closeDialog(dialogEl, false);
      return;
    }

    if (event.key === "Tab") {
      const focusables = getFocusableElements(dialogEl);
      if (focusables.length === 0) {
        event.preventDefault();
        return;
      }

      const first = focusables[0];
      const last = focusables[focusables.length - 1];

      if (event.shiftKey) {
        if (document.activeElement === first || !dialogEl.contains(document.activeElement)) {
          event.preventDefault();
          last.focus();
        }
      } else if (document.activeElement === last || !dialogEl.contains(document.activeElement)) {
        event.preventDefault();
        first.focus();
      }
    }
  }

  function toggleMobileMenu(forceOpen) {
    const menu = document.getElementById("mobile-menu");
    const btn = document.getElementById("mobile-menu-btn");
    if (!menu || !btn) {
      return;
    }

    const shouldOpen = typeof forceOpen === "boolean"
      ? forceOpen
      : menu.classList.contains("hidden");

    menu.classList.toggle("hidden", !shouldOpen);
    btn.setAttribute("aria-expanded", shouldOpen ? "true" : "false");
  }

  function toggleHeaderSearch(forceOpen) {
    const box = document.getElementById("header-search-box");
    const btn = document.getElementById("header-search-toggle");
    const input = document.getElementById("header-search-input");
    if (!box || !btn) {
      return;
    }

    const shouldOpen = typeof forceOpen === "boolean"
      ? forceOpen
      : box.classList.contains("hidden");

    box.classList.toggle("hidden", !shouldOpen);
    btn.setAttribute("aria-expanded", shouldOpen ? "true" : "false");

    if (shouldOpen && input) {
      input.focus();
    }
  }

  function initFooterYear() {
    const yearEl = document.getElementById("footer-year");
    if (yearEl) {
      yearEl.textContent = String(new Date().getFullYear());
    }
  }

  function bindGlobalUiEvents() {
    document.addEventListener("keydown", handleGlobalKeydown);

    document.addEventListener("click", function (event) {
      const target = event.target instanceof Element ? event.target : null;
      if (!target) {
        return;
      }

      if (target.id === "customizer-modal" || target.id === "cart-drawer") {
        closeDialog(target, false);
        return;
      }

      const actionEl = target.closest("[data-action]");
      if (!actionEl) {
        return;
      }

      const action = actionEl.getAttribute("data-action");
      if (action === "toggle-mobile-menu") {
        event.preventDefault();
        toggleMobileMenu();
      } else if (action === "toggle-header-search") {
        event.preventDefault();
        toggleHeaderSearch();
      }
    });
  }

  window.MOONLAB_UI = {
    formatEuro: formatEuro,
    buildWhatsAppUrl: buildWhatsAppUrl,
    showToast: showToast,
    openDialog: openDialog,
    closeDialog: closeDialog,
    toggleMobileMenu: toggleMobileMenu,
    toggleHeaderSearch: toggleHeaderSearch
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", function () {
      initFooterYear();
      bindGlobalUiEvents();
    });
  } else {
    initFooterYear();
    bindGlobalUiEvents();
  }
})(window, document);
