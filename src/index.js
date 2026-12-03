const STYLE_ID = "lcl-style";
const SVG_NS = "http://www.w3.org/2000/svg";
let instanceCount = 0;

const DEFAULT_MESSAGES = [
  "Mouture des grains…",
  "Négociation avec la machine…",
  "Le café, c'est du code liquide…",
];
const DEFAULT_ERROR_MESSAGES = [
  "La machine a besoin d'une pause café elle aussi…",
  "Un grain de sable s'est glissé dans l'engrenage !",
  "Oups, le barista numérique a renversé son clavier…",
];

const DRINKS = ["espresso", "long", "cappuccino"];

function injectStyles() {
  if (document.getElementById(STYLE_ID)) return;

  const style = document.createElement("style");
  style.id = STYLE_ID;
  style.textContent = `
    .lcl-overlay {
      position: fixed; inset: 0; z-index: 99999; display: grid; place-items: center;
      padding: 1rem; background: rgb(0 10 10 / 58%); opacity: 1;
      transition: opacity 220ms ease;
    }
    .lcl-overlay.lcl-closing { opacity: 0; }
    .lcl-dialog {
      --lcl-coffee: #6f3e25; --lcl-machine: #006638; --lcl-accent: #165C2E;
      --lcl-bg: #FEF6EC; --lcl-text: #333333; --lcl-cream: #FEF6EC;
      --lcl-error: #b42318; --lcl-smoke: #888888;
      box-sizing: border-box; width: min(90vw, 360px); padding: 1.4rem 1.35rem 1.3rem;
      border: 1px solid rgb(111 62 37 / 18%); border-radius: 22px;
      background: var(--lcl-bg); color: var(--lcl-text); text-align: center;
      box-shadow: 0 24px 80px rgb(0 0 0 / 28%); outline: none;
      font: 500 1rem/1.45 system-ui, -apple-system, "Segoe UI", sans-serif;
    }
    .lcl-title { margin: 0 0 .25rem; font-size: 1.25rem; font-weight: 750; }
    .lcl-visual { display: block; width: 100%; max-height: 255px; margin: .2rem auto .5rem; }
    .lcl-status { min-height: 1.6em; margin: .4rem 0 .9rem; color: var(--lcl-text); }
    .lcl-error-icon { margin-right: .4rem; color: var(--lcl-error); font-weight: 800; }
    .lcl-actions { display: flex; justify-content: center; gap: .6rem; margin-top: .9rem; }
    .lcl-action {
      padding: .55rem .9rem; border: 2px solid var(--lcl-accent); border-radius: 999px;
      background: var(--lcl-accent); color: #fff; font: inherit; font-weight: 700; cursor: pointer;
    }
    .lcl-action:focus-visible { outline: 3px solid var(--lcl-text); outline-offset: 3px; }
    .lcl-action-secondary { background: transparent; color: var(--lcl-text); }
    .lcl-dialog.lcl-error .lcl-action-retry { border-color: var(--lcl-error); background: var(--lcl-error); }
    .lcl-progress { height: 8px; overflow: hidden; border-radius: 99px; background: #ead9c4; }
    .lcl-progress-fill {
      width: 0; height: 100%; border-radius: inherit; background: var(--lcl-accent);
      transition: width 180ms ease;
    }
    .lcl-overlay[aria-busy="true"] .lcl-progress-fill { width: 36%; animation: lcl-progress 1.3s ease-in-out infinite alternate; }
    .lcl-drop { opacity: 0; transform-box: fill-box; transform-origin: center top; }
    .lcl-dialog.lcl-pouring .lcl-drop {
      animation: lcl-drip 1.45s linear var(--lcl-delay) infinite;
    }
    .lcl-liquid {
      transform: scaleY(0); transform-box: fill-box; transform-origin: center bottom;
    }
    .lcl-dialog.lcl-indeterminate .lcl-liquid {
      animation: lcl-fill 2.8s ease-in-out infinite alternate;
    }
    .lcl-crema, .lcl-foam {
      opacity: 0; transform-box: fill-box; transform-origin: center center;
    }
    .lcl-dialog.lcl-filled .lcl-crema { opacity: .9; }
    .lcl-dialog.lcl-cappuccino.lcl-filled .lcl-foam { opacity: 1; }
    .lcl-ripple { opacity: 0; transform-box: fill-box; transform-origin: center; }
    .lcl-dialog.lcl-pouring .lcl-ripple {
      animation: lcl-ripple 1.45s linear var(--lcl-delay) infinite;
    }
    .lcl-steam { opacity: 0; transform-box: fill-box; transform-origin: center bottom; }
    .lcl-dialog.lcl-active .lcl-steam {
      opacity: .48; animation: lcl-steam 2.1s ease-in-out var(--lcl-delay) infinite;
    }
    .lcl-dialog.lcl-ready .lcl-steam {
      opacity: .85; animation-duration: 1.35s;
    }
    .lcl-indicator { fill: var(--lcl-accent); }
    .lcl-dialog.lcl-error .lcl-indicator {
      fill: var(--lcl-error); animation: lcl-blink .7s ease-in-out infinite alternate;
    }
    .lcl-smoke { opacity: 0; transform-box: fill-box; transform-origin: center bottom; }
    .lcl-dialog.lcl-error .lcl-steam { display: none; }
    .lcl-dialog.lcl-error .lcl-smoke {
      opacity: .75; animation: lcl-smoke 1.6s ease-in-out var(--lcl-delay) infinite;
    }
    .lcl-dialog.lcl-error .lcl-drop { opacity: 0; animation: none; }
    .lcl-reduced-label { display: none; margin-top: .55rem; font-size: .9rem; }
    @keyframes lcl-drip {
      0% { opacity: 0; transform: translateY(0) scale(0); animation-timing-function: ease-out; }
      8% { opacity: 1; transform: translateY(0) scale(1); }
      14% { opacity: 1; transform: translateY(1px) scale(.95); animation-timing-function: cubic-bezier(.5,0,1,.5); }
      82% { opacity: 1; transform: translateY(var(--lcl-fall, 58px)) scale(.82); }
      90%, 100% { opacity: 0; transform: translateY(var(--lcl-fall, 58px)) scale(.35); }
    }
    @keyframes lcl-ripple {
      0%, 74% { opacity: 0; transform: scale(.1); }
      80% { opacity: .8; transform: scale(.8); }
      100% { opacity: 0; transform: scale(1.8); }
    }
    @keyframes lcl-fill { from { transform: scaleY(.12); } to { transform: scaleY(.65); } }
    @keyframes lcl-steam {
      0% { opacity: .1; transform: translateY(5px) scale(.8); }
      55% { opacity: .75; }
      100% { opacity: .05; transform: translateY(-18px) scale(1.1); }
    }
    @keyframes lcl-smoke {
      0% { opacity: 0; transform: translateY(2px) scale(.8); }
      55% { opacity: .75; }
      100% { opacity: .12; transform: translateY(-16px) scale(1.08); }
    }
    @keyframes lcl-blink { to { opacity: .25; } }
    @keyframes lcl-progress { from { transform: translateX(0); } to { transform: translateX(175%); } }
    @media (prefers-reduced-motion: reduce) {
      .lcl-overlay, .lcl-progress-fill, .lcl-liquid { transition: none; }
      .lcl-dialog.lcl-pouring .lcl-drop, .lcl-dialog.lcl-pouring .lcl-ripple,
      .lcl-dialog.lcl-indeterminate .lcl-liquid, .lcl-dialog.lcl-active .lcl-steam,
      .lcl-dialog.lcl-active .lcl-progress-fill, .lcl-dialog.lcl-error .lcl-smoke,
      .lcl-dialog.lcl-error .lcl-indicator { animation: none; }
      .lcl-drop, .lcl-ripple { display: none; }
      .lcl-dialog.lcl-active .lcl-steam { opacity: .55; transform: none; }
      .lcl-dialog.lcl-error .lcl-smoke { opacity: .65; transform: none; }
      .lcl-reduced-label { display: block; }
      .lcl-overlay[aria-busy="true"] .lcl-progress-fill { width: 100%; transform: none; }
    }
  `;
  (document.head || document.documentElement).appendChild(style);
}

function createSvgElement(name, attributes = {}) {
  const element = document.createElementNS(SVG_NS, name);
  for (const [attribute, value] of Object.entries(attributes)) {
    element.setAttribute(attribute, String(value));
  }
  return element;
}

function appendSvg(parent, name, attributes = {}) {
  const element = createSvgElement(name, attributes);
  parent.appendChild(element);
  return element;
}

/**
 * Affiche une machine à café animée dans une modale accessible.
 */
export class CoffeeLoader {
  constructor(options = {}) {
    this.options = { ...options };
    this.drink = DRINKS.includes(options.drink) ? options.drink : "espresso";
    this.progress = 0;
    this.hasProgress = false;
    this.overlay = null;
    this.dialog = null;
    this.status = null;
    this.progressFill = null;
    this.progressBar = null;
    this.percentLabel = null;
    this.previousFocus = null;
    this.messageTimer = null;
    this.slowTimer = null;
    this.timeoutTimer = null;
    this.closeTimer = null;
    this.removeTimer = null;
    this.messageIndex = 0;
    this.errorState = false;
    this.errorText = "";
    this.errorValue = null;
    this.isFinishing = false;
    this.retryButton = null;
    this.cancelButton = null;
    this.connectivityListeners = false;
    this.instanceId = `lcl-dialog-${++instanceCount}`;
    this.handleKeydown = this.handleKeydown.bind(this);
    this.handleOffline = this.handleOffline.bind(this);
    this.handleOnline = this.handleOnline.bind(this);
  }

  start() {
    if (this.overlay || typeof document === "undefined") return this;

    injectStyles();
    this.previousFocus = document.activeElement;
    const titleId = `${this.instanceId}-title`;
    const dialog = document.createElement("section");
    dialog.className = `lcl-dialog lcl-active${this.drink === "cappuccino" ? " lcl-cappuccino" : ""}`;
    dialog.setAttribute("role", "dialog");
    dialog.setAttribute("aria-modal", "true");
    dialog.setAttribute("aria-labelledby", titleId);
    dialog.setAttribute("tabindex", "-1");
    const colors = {
      "--lcl-coffee": this.options.color || "#6f3e25",
      "--lcl-machine": this.options.machineColor || "#006638",
      "--lcl-accent": this.options.accentColor || "#165C2E",
      "--lcl-bg": this.options.backgroundColor || "#FEF6EC",
      "--lcl-text": this.options.textColor || "#333333",
      "--lcl-cream": this.options.creamColor || "#FEF6EC",
    };
    for (const [name, value] of Object.entries(colors)) {
      dialog.style.setProperty(name, value);
    }

    const title = document.createElement("h2");
    title.className = "lcl-title";
    title.id = titleId;
    title.textContent = this.options.title || "Litha Espresso";
    dialog.appendChild(title);

    this.createIllustration(dialog);

    this.status = document.createElement("p");
    this.status.className = "lcl-status";
    this.status.setAttribute("role", "status");
    this.status.setAttribute("aria-live", "polite");
    this.status.textContent = this.options.message || "Préparation de votre café…";
    dialog.appendChild(this.status);

    this.percentLabel = document.createElement("span");
    this.percentLabel.className = "lcl-reduced-label";
    this.percentLabel.textContent = `Chargement… ${this.hasProgress ? this.progress : 0}%`;
    dialog.appendChild(this.percentLabel);

    const progressTrack = document.createElement("div");
    progressTrack.className = "lcl-progress";
    this.progressBar = document.createElement("div");
    this.progressBar.className = "lcl-progress-fill";
    progressTrack.appendChild(this.progressBar);
    dialog.appendChild(progressTrack);

    const actions = document.createElement("div");
    actions.className = "lcl-actions";
    this.retryButton = document.createElement("button");
    this.retryButton.className = "lcl-action lcl-action-retry";
    this.retryButton.type = "button";
    this.retryButton.textContent = "Réessayer";
    this.retryButton.hidden = true;
    this.retryButton.addEventListener("click", () => this.retry());
    actions.appendChild(this.retryButton);

    this.cancelButton = document.createElement("button");
    this.cancelButton.className = "lcl-action lcl-action-secondary";
    this.cancelButton.type = "button";
    this.cancelButton.textContent = "Annuler";
    this.cancelButton.hidden = !this.options.cancellable;
    this.cancelButton.addEventListener("click", () => this.cancel());
    actions.appendChild(this.cancelButton);
    dialog.appendChild(actions);

    this.overlay = document.createElement("div");
    this.overlay.className = "lcl-overlay";
    this.overlay.setAttribute("aria-busy", "true");
    this.overlay.appendChild(dialog);
    document.body.appendChild(this.overlay);
    this.dialog = dialog;

    document.addEventListener("keydown", this.handleKeydown);
    window.addEventListener("offline", this.handleOffline);
    window.addEventListener("online", this.handleOnline);
    this.connectivityListeners = true;
    dialog.focus();

    if (this.errorState) {
      this.renderError();
      this.scheduleErrorClose();
    } else {
      if (this.hasProgress) this.setProgress(this.progress);
      else this.setIndeterminate();
      this.resetTimeout();
      if (this.options.funnyMessages) this.startMessageRotation();
      if (typeof navigator !== "undefined" && navigator.onLine === false) this.handleOffline();
    }
    return this;
  }

  setProgress(value) {
    const numericValue = Number(value);
    if (this.errorState || this.isFinishing) return this;

    this.progress = Number.isFinite(numericValue)
      ? Math.min(100, Math.max(0, numericValue))
      : 0;
    this.hasProgress = true;
    const isReady = this.progress >= 100;
    this.resetTimeout();
    if (isReady) this.clearMessageTimer();
    else if (this.overlay && this.options.funnyMessages && this.messageTimer === null) {
      this.startMessageRotation();
    }

    if (this.overlay) {
      this.overlay.setAttribute("aria-busy", isReady ? "false" : "true");
      this.progressBar.style.width = `${this.progress}%`;
      this.progressBar.style.animation = "none";
      this.progressBar.style.transform = "none";
      this.progressBar.style.removeProperty("animation");
      this.progressBar.style.removeProperty("transform");
      this.progressBar.parentElement.setAttribute("role", "progressbar");
      this.progressBar.parentElement.setAttribute("aria-valuemin", "0");
      this.progressBar.parentElement.setAttribute("aria-valuemax", "100");
      this.progressBar.parentElement.setAttribute("aria-valuenow", String(Math.round(this.progress)));
      this.percentLabel.textContent = `Chargement… ${Math.round(this.progress)}%`;
      this.setLiquidLevel(this.progress);
      this.dialog.classList.toggle("lcl-indeterminate", false);
      this.dialog.classList.toggle("lcl-filled", this.progress > 0);
      this.dialog.classList.toggle("lcl-ready", isReady);
      this.dialog.classList.toggle("lcl-pouring", !isReady);
      this.setStatusMessage(isReady
        ? this.options.doneMessage || "Café prêt ☕"
        : this.options.message || "Préparation de votre café…");
    }
    return this;
  }

  stop() {
    return this.finish(true);
  }

  error(message) {
    if (this.errorState || this.isFinishing) return this;

    const suppliedError = message instanceof Error ? message : null;
    const suppliedMessage = typeof message === "string" ? message : suppliedError?.message;
    const displayMessage = suppliedMessage || this.options.errorMessage || this.randomErrorMessage();
    this.errorText = displayMessage;
    this.errorValue = suppliedError || new Error(displayMessage);
    this.errorState = true;
    this.clearMessageTimer();
    this.clearTimeoutTimers();
    this.renderError();
    this.scheduleErrorClose();

    if (typeof this.options.onError === "function") {
      this.options.onError(this.errorValue);
    }
    return this;
  }

  retry() {
    if (this.isFinishing) return this;
    if (!this.overlay) this.start();
    this.clearTimers();
    this.errorState = false;
    this.errorText = "";
    this.errorValue = null;
    this.progress = 0;
    this.hasProgress = true;

    if (this.dialog) {
      this.dialog.classList.remove("lcl-error", "lcl-ready", "lcl-indeterminate");
      this.dialog.classList.add("lcl-active", "lcl-pouring");
    }
    if (this.retryButton) this.retryButton.hidden = true;
    if (this.cancelButton) this.cancelButton.hidden = !this.options.cancellable;
    this.setProgress(0);
    if (this.dialog) this.dialog.focus();

    if (typeof this.options.onRetry === "function") this.options.onRetry();
    return this;
  }

  cancel() {
    if (!this.overlay || !this.options.cancellable || this.isFinishing) return this;
    try {
      if (typeof this.options.onCancel === "function") this.options.onCancel();
    } finally {
      this.finish(false);
    }
    return this;
  }

  track(promise) {
    this.start();
    return Promise.resolve(promise).then(
      (value) => {
        this.stop();
        return value;
      },
      (error) => {
        this.error(error);
        throw error;
      },
    );
  }

  destroy() {
    this.clearTimers();
    this.removeKeyListener();
    this.removeConnectivityListeners();
    if (this.overlay) this.overlay.remove();
    this.overlay = null;
    this.dialog = null;
    this.status = null;
    this.progressFill = null;
    this.progressBar = null;
    this.percentLabel = null;
    this.retryButton = null;
    this.cancelButton = null;
    this.hasProgress = false;
    this.progress = 0;
    this.errorState = false;
    this.errorText = "";
    this.errorValue = null;
    this.isFinishing = false;
    this.restoreFocus();
    return this;
  }

  finish(showDoneMessage) {
    if (this.isFinishing) return this;
    this.clearTimers();
    this.removeConnectivityListeners();
    if (!this.overlay) return this;

    if (this.retryButton) this.retryButton.hidden = true;
    if (this.cancelButton) this.cancelButton.hidden = true;
    if (this.dialog) this.dialog.focus();

    if (showDoneMessage) {
      this.errorState = false;
      this.errorText = "";
      this.errorValue = null;
      if (this.dialog) this.dialog.classList.remove("lcl-error");
      this.progress = 0;
      this.hasProgress = true;
      this.setProgress(100);
      this.status.setAttribute("role", "status");
      this.status.setAttribute("aria-live", "polite");
      this.status.textContent = this.options.doneMessage || "Café prêt ☕";
    }

    this.isFinishing = true;
    this.overlay.setAttribute("aria-busy", "false");
    const delay = Math.max(0, Number(this.options.closeDelay ?? 900) || 0);
    this.closeTimer = window.setTimeout(() => this.close(), delay);
    return this;
  }

  resetTimeout() {
    this.clearTimeoutTimers();
    if (!this.overlay || this.errorState || this.progress >= 100) return;

    const timeout = Number(this.options.timeout ?? 15000);
    if (!Number.isFinite(timeout) || timeout <= 0) return;

    this.slowTimer = window.setTimeout(() => {
      if (!this.overlay || this.errorState || this.progress >= 100) return;
      this.clearMessageTimer();
      this.setStatusMessage(this.options.slowMessage || "Ça prend plus de temps que prévu…");
    }, timeout * 0.7);
    this.timeoutTimer = window.setTimeout(() => {
      if (this.overlay && !this.errorState && this.progress < 100) this.error();
    }, timeout);
  }

  renderError() {
    if (!this.dialog || !this.status) return;

    this.dialog.classList.remove("lcl-pouring", "lcl-ready", "lcl-indeterminate");
    this.dialog.classList.add("lcl-error");
    this.overlay.setAttribute("aria-busy", "false");
    this.setLiquidLevel(50);

    this.status.setAttribute("role", "alert");
    this.status.setAttribute("aria-live", "assertive");
    const icon = document.createElement("span");
    icon.className = "lcl-error-icon";
    icon.setAttribute("aria-hidden", "true");
    icon.textContent = "⚠";
    this.status.replaceChildren(icon, document.createTextNode(this.errorText));

    this.retryButton.hidden = false;
    this.cancelButton.hidden = !this.options.cancellable;
    this.retryButton.focus();
  }

  setStatusMessage(message) {
    if (!this.status) return;
    this.status.setAttribute("role", "status");
    this.status.setAttribute("aria-live", "polite");
    this.status.textContent = message;
  }

  randomErrorMessage() {
    const messages = Array.isArray(this.options.errorMessages)
      ? this.options.errorMessages.filter((message) => typeof message === "string" && message)
      : [];
    const choices = messages.length ? messages : DEFAULT_ERROR_MESSAGES;
    return choices[Math.floor(Math.random() * choices.length)];
  }

  scheduleErrorClose() {
    if (!this.overlay || !this.options.closeOnError) return;
    const delay = Math.max(0, Number(this.options.closeDelay ?? 900) || 0);
    this.closeTimer = window.setTimeout(() => this.close(), delay);
  }

  handleOffline() {
    if (!this.overlay || this.errorState) return;
    this.error(this.options.offlineMessage || "Connexion internet indisponible.");
  }

  handleOnline() {
    if (this.overlay && !this.errorState) this.resetTimeout();
  }

  createIllustration(dialog) {
    const svg = createSvgElement("svg", {
      class: "lcl-visual",
      viewBox: "0 0 360 320",
      role: "img",
      "aria-label": "Machine espresso à deux becs qui remplit une tasse",
    });
    const defs = appendSvg(svg, "defs");
    const gradient = appendSvg(defs, "linearGradient", {
      id: `${this.instanceId}-coffee-gradient`, x1: "0", y1: "0", x2: "0", y2: "1",
    });
    appendSvg(gradient, "stop", {
      offset: "0%",
      "stop-color": "color-mix(in srgb, var(--lcl-coffee) 72%, white)",
    });
    appendSvg(gradient, "stop", { offset: "100%", "stop-color": "var(--lcl-coffee)" });

    const isLong = this.drink === "long";
    const cup = isLong
      ? { outline: "M155 230 H235 L228 281 Q195 290 162 281 Z", clip: "M163 236 H227 L221 278 Q195 285 169 278 Z", top: 236, base: 280 }
      : { outline: "M158 243 H232 L225 278 Q195 289 165 278 Z", clip: "M165 249 H225 L219 276 Q195 283 171 276 Z", top: 249, base: 278 };
    const cupClip = `${this.instanceId}-cup-clip`;
    const clip = appendSvg(defs, "clipPath", { id: cupClip });
    appendSvg(clip, "path", { d: cup.clip });
    const cupHeight = cup.base - cup.top;
    const dripStartY = 222;
    const dripPositions = [184, 206];

    // Réservoir translucide et habillage principal de la machine.
    appendSvg(svg, "path", {
      d: "M43 69 Q43 60 52 60 H76 Q84 60 84 69 V197 Q84 205 76 205 H52 Q43 205 43 197 Z",
      fill: "var(--lcl-cream)", stroke: "var(--lcl-coffee)", "stroke-width": "4",
    });
    appendSvg(svg, "path", {
      d: "M48 143 H79 V193 Q79 199 73 199 H54 Q48 199 48 193 Z",
      fill: "var(--lcl-accent)", "fill-opacity": ".42",
    });
    appendSvg(svg, "path", {
      d: "M51 83 H75 M51 94 H75 M51 105 H75",
      fill: "none", stroke: "var(--lcl-machine)", "stroke-width": "2", "stroke-opacity": ".8",
    });
    appendSvg(svg, "rect", {
      x: "72", y: "36", width: "225", height: "177", rx: "25",
      fill: "var(--lcl-machine)", stroke: "var(--lcl-coffee)", "stroke-width": "5",
    });
    appendSvg(svg, "path", {
      d: "M95 38 V30 Q95 23 103 23 H264 Q272 23 272 31 V38",
      fill: "var(--lcl-accent)", stroke: "var(--lcl-coffee)", "stroke-width": "4",
    });
    appendSvg(svg, "rect", {
      x: "113", y: "64", width: "153", height: "79", rx: "12",
      fill: "var(--lcl-cream)", stroke: "var(--lcl-coffee)", "stroke-width": "3",
    });
    appendSvg(svg, "rect", {
      x: "128", y: "77", width: "123", height: "8", rx: "4",
      fill: "var(--lcl-machine)", "fill-opacity": ".75",
    });
    appendSvg(svg, "circle", { cx: "155", cy: "111", r: "13", fill: "var(--lcl-accent)", stroke: "var(--lcl-coffee)", "stroke-width": "3" });
    appendSvg(svg, "circle", { cx: "198", cy: "111", r: "13", fill: "var(--lcl-machine)", stroke: "var(--lcl-coffee)", "stroke-width": "3" });
    appendSvg(svg, "path", { d: "M151 111 H159 M198 107 V115", stroke: "var(--lcl-coffee)", "stroke-width": "2", "stroke-linecap": "round" });
    appendSvg(svg, "circle", { class: "lcl-indicator", cx: "239", cy: "111", r: "6" });
    appendSvg(svg, "path", {
      d: "M92 162 H278 M104 175 H266",
      fill: "none", stroke: "var(--lcl-coffee)", "stroke-width": "3", "stroke-opacity": ".35",
    });

    // Plateau d'égouttage et groupe d'extraction avec porte-filtre double.
    appendSvg(svg, "rect", {
      x: "91", y: "282", width: "207", height: "17", rx: "6",
      fill: "var(--lcl-coffee)", stroke: "var(--lcl-coffee)", "stroke-width": "3",
    });
    appendSvg(svg, "path", {
      d: "M105 289 H276 M115 295 V297 M132 295 V297 M149 295 V297 M166 295 V297 M183 295 V297 M200 295 V297 M217 295 V297 M234 295 V297 M251 295 V297 M268 295 V297",
      fill: "none", stroke: "var(--lcl-cream)", "stroke-width": "2", "stroke-linecap": "round",
    });
    appendSvg(svg, "rect", {
      x: "160", y: "174", width: "63", height: "20", rx: "8",
      fill: "var(--lcl-accent)", stroke: "var(--lcl-coffee)", "stroke-width": "4",
    });
    appendSvg(svg, "circle", {
      cx: "191", cy: "199", r: "20", fill: "var(--lcl-machine)",
      stroke: "var(--lcl-coffee)", "stroke-width": "5",
    });
    appendSvg(svg, "path", {
      d: "M171 202 Q191 211 211 202 L208 213 Q191 220 174 213 Z",
      fill: "var(--lcl-coffee)", stroke: "var(--lcl-coffee)", "stroke-width": "3",
    });
    appendSvg(svg, "path", {
      d: "M174 203 L135 214 Q129 216 132 220 L139 223 Q143 224 147 221 L180 211",
      fill: "var(--lcl-accent)", stroke: "var(--lcl-coffee)", "stroke-width": "4",
      "stroke-linejoin": "round",
    });
    dripPositions.forEach((x) => {
      appendSvg(svg, "path", {
        d: `M${x} 212 V${dripStartY}`,
        fill: "none", stroke: "var(--lcl-coffee)", "stroke-width": "5", "stroke-linecap": "round",
      });
    });

    // Tasse en céramique ou verre haut, avec le liquide contenu dans son clip.
    if (isLong) {
      appendSvg(svg, "path", {
        d: cup.outline, fill: "var(--lcl-cream)", "fill-opacity": ".48",
        stroke: "var(--lcl-coffee)", "stroke-width": "4", "stroke-linejoin": "round",
      });
    }
    this.liquid = appendSvg(svg, "rect", {
      class: "lcl-liquid",
      x: "166", y: String(cup.top), width: "58", height: String(cupHeight),
      fill: `url(#${this.instanceId}-coffee-gradient)`, "clip-path": `url(#${cupClip})`,
    });
    this.crema = appendSvg(svg, "rect", {
      class: "lcl-crema",
      x: "166", y: String(cup.top), width: "58", height: "4",
      fill: "var(--lcl-cream)", "clip-path": `url(#${cupClip})`,
    });
    this.foam = appendSvg(svg, "path", {
      class: "lcl-foam",
      d: `M166 ${cup.top} Q174 ${cup.top - 4} 182 ${cup.top} Q190 ${cup.top - 5} 198 ${cup.top} Q207 ${cup.top - 4} 224 ${cup.top} V${cup.top + 14} H166 Z`,
      fill: "var(--lcl-cream)", "clip-path": `url(#${cupClip})`,
    });
    if (!isLong) {
      const cupOutline = appendSvg(svg, "path", {
        d: "M158 243 H232 L225 278 Q195 289 165 278 Z",
        fill: "var(--lcl-cream)", stroke: "var(--lcl-coffee)", "stroke-width": "4",
        "stroke-linejoin": "round",
      });
      svg.insertBefore(cupOutline, this.liquid);
    }
    appendSvg(svg, "path", {
      d: isLong ? "M234 243 H244 Q259 243 256 260 Q254 273 229 271" : "M232 250 H243 Q256 250 253 264 Q251 276 229 272",
      fill: "none", stroke: "var(--lcl-coffee)", "stroke-width": "4", "stroke-linecap": "round",
    });

    this.ripples = [];
    dripPositions.forEach((x) => {
      const position = appendSvg(svg, "g", { transform: `translate(${x} ${cup.base})` });
      position.style.setProperty("--lcl-delay", x === dripPositions[0] ? "0s" : ".17s");
      appendSvg(position, "ellipse", {
        class: "lcl-ripple", cx: "0", cy: "0", rx: "5", ry: "2",
        fill: "none", stroke: "var(--lcl-cream)", "stroke-width": "1.5",
      });
      this.ripples.push({ element: position, x });
    });

    dripPositions.forEach((x, outletIndex) => {
      [0, 1, 2].forEach((dropIndex) => {
        const delay = `${(outletIndex ? .17 : 0) + dropIndex * .43}s`;
        const dropPosition = appendSvg(svg, "g", { transform: `translate(${x} ${dripStartY})` });
        const drop = appendSvg(dropPosition, "path", {
          class: "lcl-drop",
          d: "M0 -8 C-2 -4 -7 2 -7 6 A7 7 0 1 0 7 6 C7 2 2 -4 0 -8 Z",
          fill: "var(--lcl-coffee)",
        });
        drop.style.setProperty("--lcl-delay", delay);
      });
    });

    // Trois volutes au-dessus de la tasse, décalées pour éviter un mouvement uniforme.
    [
      { d: "M174 241 C161 232 181 225 171 214", delay: "0s" },
      { d: "M194 237 C181 228 201 219 191 207", delay: ".42s" },
      { d: "M214 241 C201 232 221 225 211 214", delay: ".84s" },
    ].forEach(({ d, delay }) => {
      const steam = appendSvg(svg, "path", {
        class: "lcl-steam", d, fill: "none", stroke: "var(--lcl-accent)",
        "stroke-width": "3", "stroke-linecap": "round",
      });
      steam.style.setProperty("--lcl-delay", delay);
    });

    [
      { d: "M151 39 C139 31 160 23 149 10", delay: "0s" },
      { d: "M188 35 C176 27 197 18 186 5", delay: ".35s" },
      { d: "M225 39 C213 31 234 23 223 10", delay: ".7s" },
    ].forEach(({ d, delay }) => {
      const smoke = appendSvg(svg, "path", {
        class: "lcl-smoke", d, fill: "none", stroke: "var(--lcl-smoke)",
        "stroke-width": "4", "stroke-linecap": "round",
      });
      smoke.style.setProperty("--lcl-delay", delay);
    });

    svg.setAttribute("aria-hidden", "true");
    dialog.appendChild(svg);
    this.cup = cup;
    this.dripStartY = dripStartY;
    dialog.style.setProperty("--lcl-fall", `${Math.max(0, cup.base - dripStartY - 12)}px`);
  }

  setLiquidLevel(progress) {
    if (!this.liquid || !this.cup) return;
    const fraction = progress / 100;
    const fillHeight = (this.cup.base - this.cup.top) * fraction;
    const surfaceY = this.cup.base - fillHeight;
    this.liquid.style.transform = `scaleY(${fraction})`;
    const surfaceOffset = this.cup.base - this.cup.top - fillHeight;
    this.crema.style.transform = `translateY(${surfaceOffset}px)`;
    this.foam.style.transform = `translateY(${surfaceOffset}px)`;
    this.dialog.style.setProperty(
      "--lcl-fall",
      `${Math.max(0, surfaceY - this.dripStartY - 12)}px`,
    );
    this.ripples.forEach(({ element, x }) => {
      element.setAttribute("transform", `translate(${x} ${surfaceY})`);
    });
  }

  setIndeterminate() {
    if (!this.overlay) return;
    const track = this.progressBar.parentElement;
    track.setAttribute("role", "progressbar");
    track.setAttribute("aria-valuemin", "0");
    track.setAttribute("aria-valuemax", "100");
    track.removeAttribute("aria-valuenow");
    this.progressBar.style.removeProperty("width");
    this.progressBar.style.removeProperty("animation");
    this.dialog.classList.add("lcl-indeterminate");
    this.dialog.classList.remove("lcl-ready");
    this.dialog.classList.add("lcl-pouring");
  }

  startMessageRotation() {
    if (this.messageTimer !== null || this.progress >= 100) return;
    const supplied = Array.isArray(this.options.messages)
      ? this.options.messages.filter((message) => typeof message === "string")
      : [];
    const messages = supplied.length ? supplied : DEFAULT_MESSAGES;
    if (!messages.length) return;

    this.messageTimer = window.setInterval(() => {
      if (!this.status || !this.overlay || this.progress >= 100) return;
      this.messageIndex = (this.messageIndex + 1) % messages.length;
      this.status.textContent = messages[this.messageIndex];
    }, 2800);
  }

  handleKeydown(event) {
    if (!this.dialog) return;
    if (event.key === "Escape") {
      event.preventDefault();
      if (this.options.cancellable) this.cancel();
      return;
    }
    if (event.key !== "Tab") return;

    const focusable = this.dialog.querySelectorAll(
      'button:not([hidden]), [href], input, select, textarea, [tabindex]:not([tabindex="-1"])',
    );
    if (!focusable.length) {
      event.preventDefault();
      this.dialog.focus();
      return;
    }
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (event.shiftKey && (document.activeElement === first || document.activeElement === this.dialog)) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }

  close() {
    if (!this.overlay) return;
    this.clearTimers();
    this.removeKeyListener();
    this.removeConnectivityListeners();
    this.isFinishing = true;
    this.overlay.classList.add("lcl-closing");
    this.removeTimer = window.setTimeout(() => {
      if (this.overlay) this.overlay.remove();
      this.overlay = null;
      this.dialog = null;
      this.status = null;
      this.progressFill = null;
      this.progressBar = null;
      this.percentLabel = null;
      this.retryButton = null;
      this.cancelButton = null;
      this.restoreFocus();
      this.hasProgress = false;
      this.progress = 0;
      this.errorState = false;
      this.errorText = "";
      this.errorValue = null;
      this.isFinishing = false;
    }, 220);
  }

  clearTimeoutTimers() {
    if (this.slowTimer !== null) window.clearTimeout(this.slowTimer);
    if (this.timeoutTimer !== null) window.clearTimeout(this.timeoutTimer);
    this.slowTimer = null;
    this.timeoutTimer = null;
  }

  clearMessageTimer() {
    if (this.messageTimer !== null) window.clearInterval(this.messageTimer);
    this.messageTimer = null;
  }

  clearTimers() {
    this.clearMessageTimer();
    this.clearTimeoutTimers();
    if (this.closeTimer !== null) window.clearTimeout(this.closeTimer);
    if (this.removeTimer !== null) window.clearTimeout(this.removeTimer);
    this.closeTimer = null;
    this.removeTimer = null;
  }

  removeKeyListener() {
    if (typeof document !== "undefined") {
      document.removeEventListener("keydown", this.handleKeydown);
    }
  }

  removeConnectivityListeners() {
    if (!this.connectivityListeners || typeof window === "undefined") return;
    window.removeEventListener("offline", this.handleOffline);
    window.removeEventListener("online", this.handleOnline);
    this.connectivityListeners = false;
  }

  restoreFocus() {
    if (this.previousFocus && typeof this.previousFocus.focus === "function") {
      this.previousFocus.focus();
    }
    this.previousFocus = null;
  }
}
