(function (window, document) {
  "use strict";

  /*
   * Nota tecnica: la validazione lato client tramite localStorage non può impedire
   * la manipolazione manuale da parte di utenti esperti. Il controllo definitivo
   * del codice e dello screenshot del Mi Piace avviene manualmente su WhatsApp.
   */

  const SVG_NS = "http://www.w3.org/2000/svg";
  let likeConfirmed = false;
  let isSpinning = false;
  let activeReward = null;

  function getWheelConfig() {
    const cfg = window.MOONLAB_CONFIG || {};
    const wheelCfg = cfg.wheel || {};
    return {
      storageKey: wheelCfg.storageKey || "moonlab_wheel_reward_v1",
      validityDays: Number(wheelCfg.validityDays || 7),
      segments: Array.isArray(wheelCfg.segments) ? wheelCfg.segments : []
    };
  }

  function loadStoredReward() {
    const wheelCfg = getWheelConfig();
    try {
      const raw = window.localStorage.getItem(wheelCfg.storageKey);
      if (!raw) {
        return null;
      }
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed.wonIndex !== "number" || !parsed.code) {
        window.localStorage.removeItem(wheelCfg.storageKey);
        return null;
      }
      if (parsed.expiresAt && Number(parsed.expiresAt) <= Date.now()) {
        window.localStorage.removeItem(wheelCfg.storageKey);
        return null;
      }
      const segment = wheelCfg.segments[parsed.wonIndex];
      if (!segment) {
        window.localStorage.removeItem(wheelCfg.storageKey);
        return null;
      }
      return parsed;
    } catch (e) {
      return null;
    }
  }

  function saveStoredReward(payload) {
    const wheelCfg = getWheelConfig();
    try {
      window.localStorage.setItem(wheelCfg.storageKey, JSON.stringify(payload));
    } catch (e) {
      // Ignora errori storage
    }
  }

  function generateDiscountCode() {
    const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    let suffix = "";
    if (window.crypto && typeof window.crypto.getRandomValues === "function") {
      const bytes = new Uint8Array(4);
      window.crypto.getRandomValues(bytes);
      for (let i = 0; i < bytes.length; i += 1) {
        suffix += alphabet[bytes[i] % alphabet.length];
      }
    } else {
      for (let i = 0; i < 4; i += 1) {
        suffix += alphabet[Math.floor(Math.random() * alphabet.length)];
      }
    }
    return "MOON-" + suffix;
  }

  function pickWeightedIndex(segments) {
    const totalWeight = segments.reduce(function (acc, seg) {
      return acc + Math.max(0, Number(seg.weight || 0));
    }, 0);

    if (totalWeight <= 0) {
      return 0;
    }

    let threshold = Math.random() * totalWeight;
    for (let i = 0; i < segments.length; i += 1) {
      threshold -= Math.max(0, Number(segments[i].weight || 0));
      if (threshold <= 0) {
        return i;
      }
    }
    return segments.length - 1;
  }

  function computeTargetRotation(segmentIndex, totalSegments, extraTurns) {
    const sliceAngle = 360 / totalSegments;
    const sliceCenter = segmentIndex * sliceAngle + sliceAngle / 2;
    const normalizedStop = (360 - (sliceCenter % 360)) % 360;
    const turns = typeof extraTurns === "number" ? extraTurns : 5;
    return turns * 360 + normalizedStop;
  }

  function polarToCartesian(cx, cy, radius, angleDeg) {
    const rad = ((angleDeg - 90) * Math.PI) / 180;
    return {
      x: cx + radius * Math.cos(rad),
      y: cy + radius * Math.sin(rad)
    };
  }

  function renderWheelSvg() {
    const svg = document.getElementById("wheel-svg");
    const wheelCfg = getWheelConfig();
    const segments = wheelCfg.segments;
    if (!svg || segments.length === 0) {
      return;
    }

    svg.textContent = "";

    const cx = 160;
    const cy = 160;
    const radius = 152;
    const total = segments.length;
    const sliceAngle = 360 / total;

    const outerRing = document.createElementNS(SVG_NS, "circle");
    outerRing.setAttribute("cx", String(cx));
    outerRing.setAttribute("cy", String(cy));
    outerRing.setAttribute("r", "156");
    outerRing.setAttribute("fill", "#2C2926");
    svg.appendChild(outerRing);

    segments.forEach(function (seg, idx) {
      const startAngle = idx * sliceAngle;
      const endAngle = startAngle + sliceAngle;
      const startPt = polarToCartesian(cx, cy, radius, endAngle);
      const endPt = polarToCartesian(cx, cy, radius, startAngle);
      const largeArc = sliceAngle > 180 ? 1 : 0;

      const d = [
        "M", cx, cy,
        "L", startPt.x.toFixed(2), startPt.y.toFixed(2),
        "A", radius, radius, 0, largeArc, 0, endPt.x.toFixed(2), endPt.y.toFixed(2),
        "Z"
      ].join(" ");

      const path = document.createElementNS(SVG_NS, "path");
      path.setAttribute("d", d);
      path.setAttribute("fill", seg.bg || "#FAF8F5");
      path.setAttribute("stroke", "#8A6A2C");
      path.setAttribute("stroke-width", "1.5");
      svg.appendChild(path);

      const midAngle = startAngle + sliceAngle / 2;
      const labelPt = polarToCartesian(cx, cy, radius * 0.64, midAngle);

      const textEl = document.createElementNS(SVG_NS, "text");
      textEl.setAttribute("x", labelPt.x.toFixed(2));
      textEl.setAttribute("y", labelPt.y.toFixed(2));
      textEl.setAttribute("fill", seg.text || "#2C2926");
      textEl.setAttribute("font-family", "Montserrat, sans-serif");
      textEl.setAttribute("font-size", "12");
      textEl.setAttribute("font-weight", "700");
      textEl.setAttribute("text-anchor", "middle");
      textEl.setAttribute("transform", "rotate(" + midAngle.toFixed(2) + " " + labelPt.x.toFixed(2) + " " + labelPt.y.toFixed(2) + ")");

      const tspan1 = document.createElementNS(SVG_NS, "tspan");
      tspan1.setAttribute("x", labelPt.x.toFixed(2));
      tspan1.setAttribute("dy", "-4");
      tspan1.textContent = seg.line1 || seg.label || "";

      const tspan2 = document.createElementNS(SVG_NS, "tspan");
      tspan2.setAttribute("x", labelPt.x.toFixed(2));
      tspan2.setAttribute("dy", "15");
      tspan2.textContent = seg.line2 || "";

      textEl.appendChild(tspan1);
      textEl.appendChild(tspan2);
      svg.appendChild(textEl);
    });
  }

  function renderProbabilitiesList() {
    const listEl = document.getElementById("wheel-probabilities-list");
    const wheelCfg = getWheelConfig();
    const segments = wheelCfg.segments;
    if (!listEl || segments.length === 0) {
      return;
    }

    const totalWeight = segments.reduce(function (acc, seg) {
      return acc + Math.max(0, Number(seg.weight || 0));
    }, 0);

    listEl.textContent = "";
    segments.forEach(function (seg) {
      const li = document.createElement("li");
      const pct = totalWeight > 0
        ? ((Math.max(0, Number(seg.weight || 0)) / totalWeight) * 100).toFixed(1).replace(".0", "")
        : "0";
      li.textContent = seg.label + ": probabilità " + pct + "% — " + (seg.detail || "");
      listEl.appendChild(li);
    });
  }

  function showRewardState(reward, animateFromZero) {
    const wheelCfg = getWheelConfig();
    const segments = wheelCfg.segments;
    const segment = segments[reward.wonIndex];
    if (!segment) {
      return;
    }

    activeReward = reward;

    const rotator = document.getElementById("wheel-rotator");
    const statusText = document.getElementById("wheel-status-text");
    const resultBox = document.getElementById("wheel-result-box");
    const wonLabel = document.getElementById("wheel-won-label");
    const wonCode = document.getElementById("wheel-won-code");
    const wonDetail = document.getElementById("wheel-won-detail");
    const waRedeemLink = document.getElementById("wheel-wa-redeem");
    const confirmBtn = document.getElementById("wheel-confirm-btn");
    const centerBtn = document.getElementById("wheel-center-btn");

    const finalDeg = typeof reward.rotationDeg === "number"
      ? reward.rotationDeg
      : computeTargetRotation(reward.wonIndex, segments.length, 0);

    if (rotator) {
      if (!animateFromZero) {
        rotator.style.transition = "none";
        rotator.style.transform = "rotate(" + finalDeg + "deg)";
        void rotator.offsetWidth;
        rotator.style.transition = "";
      } else {
        rotator.style.transform = "rotate(" + finalDeg + "deg)";
      }
    }

    const expiryDateStr = reward.expiresAt
      ? new Date(Number(reward.expiresAt)).toLocaleDateString("it-IT")
      : "";

    if (statusText) {
      statusText.textContent = "Hai ottenuto: " + segment.label + (expiryDateStr ? " (valido fino al " + expiryDateStr + ")." : ".");
    }

    if (wonLabel) {
      wonLabel.textContent = segment.label;
    }
    if (wonCode) {
      wonCode.textContent = reward.code;
    }
    if (wonDetail) {
      wonDetail.textContent = (segment.detail || "") + (expiryDateStr ? " Scadenza codice: " + expiryDateStr + "." : "");
    }

    if (waRedeemLink) {
      const cfg = window.MOONLAB_CONFIG || {};
      const siteName = cfg.siteName || "MoonLab Creazioni";
      const msg = [
        `Ciao ${siteName}! Ho girato la ruota social e ho ottenuto: ${segment.label}.`,
        `• Codice: ${reward.code}`,
        "• Allego qui lo screenshot del Mi Piace."
      ].join("\n");

      waRedeemLink.setAttribute(
        "href",
        window.MOONLAB_UI
          ? window.MOONLAB_UI.buildWhatsAppUrl(msg)
          : `https://wa.me/393513137973?text=${encodeURIComponent(msg)}`
      );
    }

    if (resultBox) {
      resultBox.classList.remove("hidden");
    }

    if (confirmBtn) {
      confirmBtn.disabled = true;
      confirmBtn.textContent = "Confermato";
      confirmBtn.classList.add("opacity-60", "cursor-not-allowed");
    }

    if (centerBtn) {
      centerBtn.disabled = true;
      centerBtn.classList.add("opacity-60", "cursor-not-allowed");
    }

    if (window.MOONLAB_CART && typeof window.MOONLAB_CART.renderCartDrawer === "function") {
      window.MOONLAB_CART.renderCartDrawer();
    }
  }

  function handleConfirmSocialLike() {
    if (activeReward || isSpinning) {
      return;
    }

    likeConfirmed = true;
    const confirmBtn = document.getElementById("wheel-confirm-btn");
    const statusText = document.getElementById("wheel-status-text");
    const centerBtn = document.getElementById("wheel-center-btn");

    if (confirmBtn) {
      confirmBtn.disabled = true;
      confirmBtn.textContent = "Confermato — ora premi Gira";
      confirmBtn.classList.add("bg-goldDark");
    }

    if (centerBtn) {
      centerBtn.classList.add("pulse-gold-ring");
    }

    if (statusText) {
      statusText.textContent = "Conferma registrata. Premi il pulsante centrale Gira per estrarre il vantaggio.";
    }

    if (window.MOONLAB_UI) {
      window.MOONLAB_UI.showToast("Conferma registrata! Ora puoi girare la ruota.");
    }
  }

  function handleSpinWheel() {
    if (isSpinning) {
      return;
    }

    if (activeReward) {
      if (window.MOONLAB_UI) {
        window.MOONLAB_UI.showToast("Hai già un codice attivo: " + activeReward.code);
      }
      return;
    }

    if (!likeConfirmed) {
      if (window.MOONLAB_UI) {
        window.MOONLAB_UI.showToast("Prima metti Mi Piace su Instagram o TikTok e premi Conferma.");
      }
      const confirmBtn = document.getElementById("wheel-confirm-btn");
      if (confirmBtn) {
        confirmBtn.focus();
      }
      return;
    }

    const wheelCfg = getWheelConfig();
    const segments = wheelCfg.segments;
    if (segments.length === 0) {
      return;
    }

    isSpinning = true;
    const wonIndex = pickWeightedIndex(segments);
    const segment = segments[wonIndex];
    const targetDeg = computeTargetRotation(wonIndex, segments.length, 5);
    const rotator = document.getElementById("wheel-rotator");
    const centerBtn = document.getElementById("wheel-center-btn");
    const statusText = document.getElementById("wheel-status-text");

    if (centerBtn) {
      centerBtn.classList.remove("pulse-gold-ring");
      centerBtn.disabled = true;
    }

    if (statusText) {
      statusText.textContent = "Estrazione in corso...";
    }

    if (rotator) {
      rotator.style.transform = "rotate(" + targetDeg + "deg)";
    }

    const validityMs = wheelCfg.validityDays * 24 * 60 * 60 * 1000;
    const rewardPayload = {
      wonIndex: wonIndex,
      segmentId: segment.id,
      label: segment.label,
      code: generateDiscountCode(),
      rotationDeg: targetDeg % 360,
      createdAt: Date.now(),
      expiresAt: Date.now() + validityMs
    };

    window.setTimeout(function () {
      isSpinning = false;
      saveStoredReward(rewardPayload);
      showRewardState(rewardPayload, false);
      if (window.MOONLAB_UI) {
        window.MOONLAB_UI.showToast("Hai ottenuto: " + segment.label + " (" + rewardPayload.code + ")");
      }
    }, 4700);
  }

  function initWheel() {
    if (!document.getElementById("wheel-svg")) {
      return;
    }

    renderWheelSvg();
    renderProbabilitiesList();

    const stored = loadStoredReward();
    if (stored) {
      likeConfirmed = true;
      showRewardState(stored, false);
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
      if (action === "confirm-social-like") {
        event.preventDefault();
        handleConfirmSocialLike();
      } else if (action === "spin-wheel") {
        event.preventDefault();
        handleSpinWheel();
      }
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initWheel);
  } else {
    initWheel();
  }
})(window, document);
