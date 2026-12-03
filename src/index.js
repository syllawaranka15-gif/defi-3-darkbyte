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
    .lcl-backdrop {
      position: fixed; inset: 0; z-index: 99999; display: flex; align-items: center;
      justify-content: center; overflow-y: auto; padding: 16px;
      background: rgb(15 20 17 / 72%); backdrop-filter: blur(8px);
      opacity: 1; transition: opacity 280ms ease;
    }
    .lcl-backdrop.lcl-closing { opacity: 0; }
    .lcl-modal {
      --lcl-machine: #006638; --lcl-accent: #165C2E; --lcl-bg: #FEF6EC;
      --lcl-text: #333333; --lcl-coffee: #6F3E25; --lcl-cream: #E6C18A;
      --lcl-ok: #2E9E5B; --lcl-warm: #C44D0E; --lcl-warm-glow: #F27A24;
      --lcl-error: #C62828; --lcl-text-muted: #5C4F42;
      --lcl-progress: 0; --lcl-fall: 52px; --lcl-ripple-y: 0px; --lcl-crema-y: 32px;
      box-sizing: border-box; width: min(90vw, 360px); max-width: 360px;
      padding: 24px 24px 22px; border: 0; border-radius: 28px;
      background: var(--lcl-bg); color: var(--lcl-text); text-align: center;
      box-shadow: 0 24px 48px -12px rgb(0 0 0 / 42%), 0 0 0 1px rgb(22 92 46 / 8%);
      outline: none; font: 500 1rem/1.45 system-ui, -apple-system, "Segoe UI", sans-serif;
      display: flex; flex-direction: column; align-items: center;
      margin-block: auto;
      animation: lcl-modal-in 420ms cubic-bezier(.22, 1, .36, 1) both;
      will-change: transform, opacity;
    }
    .lcl-modal.lcl-modal--closing {
      animation: lcl-modal-out 280ms ease-in forwards;
    }
    @keyframes lcl-modal-in {
      from { opacity: 0; transform: scale(.92) translateY(10px); }
      to { opacity: 1; transform: scale(1) translateY(0); }
    }
    @keyframes lcl-modal-out {
      from { opacity: 1; transform: scale(1); }
      to { opacity: 0; transform: scale(.96); }
    }
    .lcl-title {
      margin: 0 0 6px; color: var(--lcl-accent); font-size: 13px;
      font-weight: 700; letter-spacing: .08em; text-transform: uppercase;
    }
    .lcl-visual {
      display: block; width: 100%; max-width: 276px; height: auto;
      margin: 2px 0 10px; overflow: visible;
    }
    .lcl-modal.lcl-modal--loading .lcl-machine-body {
      transform-box: fill-box; transform-origin: center bottom;
      animation: lcl-grind-vibrate 240ms ease-in-out infinite;
    }
    @keyframes lcl-grind-vibrate {
      0%, 100% { transform: translate(0, 0) rotate(0); }
      25% { transform: translate(-.7px, -.4px) rotate(-.18deg); }
      50% { transform: translate(.7px, .3px) rotate(.18deg); }
      75% { transform: translate(-.4px, .4px) rotate(-.1deg); }
    }
    .lcl-bean-bounce { transform-box: fill-box; transform-origin: center; opacity: 0; }
    .lcl-modal.lcl-modal--loading .lcl-bean-bounce--1 { animation: lcl-bean-hop 1.9s cubic-bezier(.34, 1.56, .64, 1) infinite; }
    .lcl-modal.lcl-modal--loading .lcl-bean-bounce--2 { animation: lcl-bean-hop 2.2s cubic-bezier(.34, 1.56, .64, 1) .45s infinite; }
    .lcl-modal.lcl-modal--loading .lcl-bean-bounce--3 { animation: lcl-bean-hop 2.05s cubic-bezier(.34, 1.56, .64, 1) .9s infinite; }
    @keyframes lcl-bean-hop {
      0%, 100% { opacity: .75; transform: translateY(0) rotate(0); }
      22% { opacity: 1; transform: translateY(-9px) rotate(-14deg); }
      45% { opacity: .9; transform: translateY(0) rotate(6deg); }
      60% { opacity: .95; transform: translateY(-4px) rotate(-5deg); }
      78% { opacity: .75; transform: translateY(0) rotate(0); }
    }
    .lcl-led { transform-box: fill-box; transform-origin: center; }
    .lcl-modal.lcl-modal--loading .lcl-led {
      fill: var(--lcl-warm-glow); animation: lcl-led-pulse 1.5s ease-in-out infinite;
    }
    .lcl-modal.lcl-modal--done .lcl-led { fill: var(--lcl-ok); opacity: 1; }
    .lcl-modal.lcl-modal--error .lcl-led {
      fill: var(--lcl-error); animation: lcl-led-blink 750ms steps(2, start) infinite;
    }
    @keyframes lcl-led-pulse {
      0%, 100% { opacity: .45; transform: scale(.92); }
      50% { opacity: 1; transform: scale(1.12); }
    }
    @keyframes lcl-led-blink { 0%, 100% { opacity: 1; } 50% { opacity: .18; } }
    .lcl-drop { transform-box: fill-box; transform-origin: 50% 0; opacity: 0; }
    .lcl-modal.lcl-modal--loading .lcl-drop--left {
      animation: lcl-drop-fall 1.35s cubic-bezier(.55, .05, .85, .35) infinite;
    }
    .lcl-modal.lcl-modal--loading .lcl-drop--right {
      animation: lcl-drop-fall 1.35s cubic-bezier(.55, .05, .85, .35) -.68s infinite;
    }
    @keyframes lcl-drop-fall {
      0% { opacity: 0; transform: translateY(0) scale(.25); }
      24% { opacity: 1; transform: translateY(1px) scale(.95); }
      32% { opacity: 1; transform: translateY(2px) scale(1); }
      82% { opacity: 1; transform: translateY(var(--lcl-fall)) scale(.85, 1.15); }
      90%, 100% { opacity: 0; transform: translateY(var(--lcl-fall)) scale(1.1, .5); }
    }
    .lcl-ripple {
      transform-box: fill-box; transform-origin: center; opacity: 0;
      transform: translateY(var(--lcl-ripple-y, 0px)) scale(.25);
    }
    .lcl-modal.lcl-modal--loading .lcl-ripple--left { animation: lcl-ripple-wave 1.35s ease-out infinite; }
    .lcl-modal.lcl-modal--loading .lcl-ripple--right { animation: lcl-ripple-wave 1.35s ease-out -.68s infinite; }
    @keyframes lcl-ripple-wave {
      0%, 78% { opacity: 0; transform: translateY(var(--lcl-ripple-y, 0px)) scale(.25); }
      84% { opacity: .75; transform: translateY(var(--lcl-ripple-y, 0px)) scale(.55); }
      100% { opacity: 0; transform: translateY(var(--lcl-ripple-y, 0px)) scale(1.45); }
    }
    .lcl-coffee-level {
      transform-box: fill-box; transform-origin: 50% 100%;
      transform: scaleY(var(--lcl-progress, 0)); transition: transform 350ms cubic-bezier(.22, 1, .36, 1);
    }
    .lcl-modal.lcl-indeterminate .lcl-coffee-level {
      animation: lcl-fill 2.8s ease-in-out infinite alternate;
    }
    @keyframes lcl-fill { from { transform: scaleY(.12); } to { transform: scaleY(.65); } }
    .lcl-modal.lcl-indeterminate .lcl-crema-layer {
      animation: lcl-crema-fill 2.8s ease-in-out infinite alternate;
    }
    @keyframes lcl-crema-fill {
      from { transform: translateY(var(--lcl-crema-start-y)); }
      to { transform: translateY(var(--lcl-crema-end-y)); }
    }
    .lcl-crema-wave { transform-box: fill-box; transform-origin: center; }
    .lcl-crema-layer { transform: translateY(var(--lcl-crema-y, 0px)); }
    .lcl-modal.lcl-modal--loading .lcl-crema-wave { animation: lcl-wave-slosh 2.2s ease-in-out infinite; }
    @keyframes lcl-wave-slosh {
      0%, 100% { transform: translateX(-1.5px) scaleY(1); }
      50% { transform: translateX(1.5px) scaleY(1.12); }
    }
    .lcl-cappuccino-foam { opacity: 0; }
    .lcl-modal.lcl-cappuccino.lcl-filled .lcl-cappuccino-foam { opacity: .95; }
    .lcl-modal.lcl-cappuccino.lcl-indeterminate .lcl-cappuccino-foam { opacity: .95; }
    .lcl-modal.lcl-modal--done .lcl-cup-group {
      transform-box: fill-box; transform-origin: center bottom;
      animation: lcl-cup-bounce 850ms cubic-bezier(.34, 1.56, .64, 1) .15s both;
    }
    @keyframes lcl-cup-bounce {
      0%, 100% { transform: translateY(0) scale(1); }
      35% { transform: translateY(-7px) scale(1.03, .98); }
      65% { transform: translateY(1px) scale(.98, 1.02); }
    }
    .lcl-steam-line { transform-box: fill-box; transform-origin: center bottom; opacity: 0; }
    .lcl-modal.lcl-modal--loading .lcl-steam-line--1 { animation: lcl-steam-soft 2.8s ease-in-out infinite; }
    .lcl-modal.lcl-modal--loading .lcl-steam-line--2 { animation: lcl-steam-soft 2.8s ease-in-out .9s infinite; }
    .lcl-modal.lcl-modal--loading .lcl-steam-line--3 { animation: lcl-steam-soft 2.8s ease-in-out 1.7s infinite; }
    .lcl-modal.lcl-modal--done .lcl-steam-line--1 { animation: lcl-steam-rich 2.4s ease-in-out infinite; }
    .lcl-modal.lcl-modal--done .lcl-steam-line--2 { animation: lcl-steam-rich 2.4s ease-in-out .7s infinite; }
    .lcl-modal.lcl-modal--done .lcl-steam-line--3 { animation: lcl-steam-rich 2.4s ease-in-out 1.4s infinite; }
    @keyframes lcl-steam-soft {
      0% { opacity: 0; transform: translateY(4px) scaleY(.75); }
      35% { opacity: .32; transform: translateY(-4px) scaleY(.95); }
      70% { opacity: .22; transform: translateY(-11px) scaleY(1.05); }
      100% { opacity: 0; transform: translateY(-17px) scaleY(1.1); }
    }
    @keyframes lcl-steam-rich {
      0% { opacity: 0; transform: translateY(4px) scaleY(.8); }
      30% { opacity: .72; transform: translateY(-6px) scaleY(1); }
      70% { opacity: .52; transform: translateY(-15px) scaleY(1.12); }
      100% { opacity: 0; transform: translateY(-23px) scaleY(1.18); }
    }
    .lcl-burst { transform-box: fill-box; transform-origin: center; opacity: 0; }
    .lcl-modal.lcl-modal--done .lcl-burst--1 { animation: lcl-burst-pop 1.8s ease-out .2s infinite; }
    .lcl-modal.lcl-modal--done .lcl-burst--2 { animation: lcl-burst-pop 1.8s ease-out .55s infinite; }
    .lcl-modal.lcl-modal--done .lcl-burst--3 { animation: lcl-burst-pop 1.8s ease-out .9s infinite; }
    .lcl-modal.lcl-modal--done .lcl-burst--4 { animation: lcl-burst-pop 1.8s ease-out 1.25s infinite; }
    @keyframes lcl-burst-pop {
      0% { opacity: 0; transform: translateY(6px) scale(.4) rotate(0); }
      30% { opacity: 1; transform: translateY(-6px) scale(1.1) rotate(12deg); }
      75% { opacity: .8; transform: translateY(-14px) scale(.9) rotate(-8deg); }
      100% { opacity: 0; transform: translateY(-20px) scale(.5) rotate(18deg); }
    }
    .lcl-smoke { transform-box: fill-box; transform-origin: center; opacity: 0; }
    .lcl-modal.lcl-modal--error .lcl-smoke--1 { animation: lcl-smoke-rise 2.6s ease-out infinite; }
    .lcl-modal.lcl-modal--error .lcl-smoke--2 { animation: lcl-smoke-rise 2.6s ease-out .85s infinite; }
    .lcl-modal.lcl-modal--error .lcl-smoke--3 { animation: lcl-smoke-rise 2.6s ease-out 1.65s infinite; }
    @keyframes lcl-smoke-rise {
      0% { opacity: 0; transform: translateY(6px) scale(.65); }
      25% { opacity: .65; transform: translateY(-4px) scale(.95); }
      70% { opacity: .38; transform: translateY(-16px) scale(1.22); }
      100% { opacity: 0; transform: translateY(-26px) scale(1.4); }
    }
    .lcl-modal.lcl-modal--error .lcl-drop,
    .lcl-modal.lcl-modal--error .lcl-steam-line { animation: none; opacity: 0; }
    .lcl-progress-wrap { width: 100%; display: flex; align-items: center; gap: 10px; margin-bottom: 12px; }
    .lcl-progress-track {
      flex: 1; height: 6px; overflow: hidden; border-radius: 999px;
      background: rgb(22 92 46 / 14%);
    }
    .lcl-progress-fill {
      width: 100%; height: 100%; border-radius: inherit;
      background: linear-gradient(90deg, var(--lcl-machine), var(--lcl-warm-glow));
      transform: scaleX(var(--lcl-progress, 0)); transform-origin: left center;
      transition: transform 350ms cubic-bezier(.22, 1, .36, 1);
    }
    .lcl-modal.lcl-indeterminate .lcl-progress-fill {
      width: 36%; animation: lcl-progress 1.3s ease-in-out infinite alternate;
    }
    .lcl-modal.lcl-modal--done .lcl-progress-fill {
      background: linear-gradient(90deg, var(--lcl-accent), var(--lcl-ok));
    }
    .lcl-modal.lcl-modal--error .lcl-progress-fill { background: var(--lcl-error); }
    @keyframes lcl-progress {
      from { transform: translateX(-100%); }
      to { transform: translateX(175%); }
    }
    .lcl-percent {
      min-width: 40px; color: var(--lcl-text); text-align: right;
      font-size: 13px; font-weight: 700; font-variant-numeric: tabular-nums;
    }
    .lcl-messages {
      position: relative; width: 100%; min-height: 24px; display: flex;
      align-items: center; justify-content: center;
    }
    .lcl-status {
      min-height: 24px; margin: 0; color: var(--lcl-text);
      font-size: 14.5px; font-weight: 500; line-height: 1.35;
    }
    .lcl-status.lcl-message-change { animation: lcl-message-in 280ms ease both; }
    @keyframes lcl-message-in {
      from { opacity: 0; }
      to { opacity: 1; }
    }
    .lcl-modal.lcl-modal--done .lcl-status {
      display: flex; align-items: center; justify-content: center; gap: 8px;
      color: var(--lcl-accent); font-size: 17px; font-weight: 700;
    }
    .lcl-status-sub {
      margin: 4px 0 0; color: var(--lcl-text-muted); font-size: 13.5px;
    }
    .lcl-status[role="alert"] {
      display: flex; align-items: center; justify-content: center; gap: 8px;
      color: var(--lcl-error); font-size: 15.5px; font-weight: 700;
    }
    .lcl-error-icon { width: 20px; height: 20px; flex-shrink: 0; }
    .lcl-msg-reduced { display: none; font-size: 14.5px; font-weight: 500; color: var(--lcl-text); }
    .lcl-actions { width: 100%; display: flex; gap: 10px; margin-top: 16px; }
    .lcl-actions[hidden], .lcl-status-sub[hidden] { display: none !important; }
    .lcl-btn {
      flex: 1; appearance: none; padding: 11px 14px; border: 0;
      border-radius: 14px; font: 600 14px/1.4 system-ui, sans-serif;
      cursor: pointer; transition: transform 160ms ease, opacity 160ms ease;
    }
    .lcl-btn:hover { opacity: .92; }
    .lcl-btn:active { transform: scale(.97); }
    .lcl-btn:focus-visible { outline: 2px solid var(--lcl-accent); outline-offset: 2px; }
    .lcl-btn--primary { background: var(--lcl-warm); color: #fff; }
    .lcl-btn--secondary {
      border: 1.5px solid rgb(51 51 51 / 35%); background: transparent; color: var(--lcl-text);
    }
    @media (max-height: 460px) {
      .lcl-backdrop { align-items: flex-start; }
      .lcl-modal { margin-block: 0; }
    }
    @media (prefers-reduced-motion: reduce) {
      .lcl-backdrop, .lcl-modal, .lcl-modal * { animation: none !important; transition: none !important; }
      .lcl-drop, .lcl-ripple, .lcl-steam-line, .lcl-bean-bounce, .lcl-burst, .lcl-smoke { opacity: 0 !important; }
      .lcl-modal.lcl-indeterminate .lcl-progress-fill { width: 100%; transform: scaleX(0); }
      .lcl-modal.lcl-modal--loading .lcl-status {
        position: absolute; width: 1px; height: 1px; padding: 0; margin: -1px;
        overflow: hidden; clip: rect(0, 0, 0, 0); white-space: nowrap; border: 0;
      }
      .lcl-modal.lcl-modal--loading .lcl-msg-reduced { display: block; }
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
    this.statusSub = null;
    this.reducedMessage = null;
    this.actions = null;
    this.illustration = null;
    this.progressFill = null;
    this.progressBar = null;
    this.percentLabel = null;
    this.liquid = null;
    this.cup = null;
    this.dripStartY = null;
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
    this.instanceId = `lcl-modal-${++instanceCount}`;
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
    dialog.className = `lcl-modal lcl-modal--loading lcl-active${this.drink === "cappuccino" ? " lcl-cappuccino" : ""}`;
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
      "--lcl-cream": this.options.creamColor || "#E6C18A",
      "--lcl-ok": this.options.okColor || "#2E9E5B",
      "--lcl-warm": this.options.warmColor || "#C44D0E",
      "--lcl-warm-glow": this.options.warmGlowColor || "#F27A24",
      "--lcl-error": this.options.errorColor || "#C62828",
      "--lcl-text-muted": this.options.textMutedColor || "#5C4F42",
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

    const progressWrap = document.createElement("div");
    progressWrap.className = "lcl-progress-wrap";
    const progressTrack = document.createElement("div");
    progressTrack.className = "lcl-progress-track";
    progressTrack.setAttribute("role", "progressbar");
    progressTrack.setAttribute("aria-valuemin", "0");
    progressTrack.setAttribute("aria-valuemax", "100");
    progressTrack.setAttribute("aria-label", "Progression de la préparation");
    this.progressBar = document.createElement("div");
    this.progressBar.className = "lcl-progress-fill";
    progressTrack.appendChild(this.progressBar);
    progressWrap.appendChild(progressTrack);

    this.percentLabel = document.createElement("span");
    this.percentLabel.className = "lcl-percent";
    this.percentLabel.textContent = `Chargement… ${this.hasProgress ? this.progress : 0}%`;
    progressWrap.appendChild(this.percentLabel);
    dialog.appendChild(progressWrap);

    const messages = document.createElement("div");
    messages.className = "lcl-messages";
    this.status = document.createElement("p");
    this.status.className = "lcl-status";
    this.status.setAttribute("role", "status");
    this.status.setAttribute("aria-live", "polite");
    this.status.textContent = this.prefersReducedMotion()
      ? "Chargement…"
      : this.options.message || "Préparation de votre café…";
    messages.appendChild(this.status);
    this.reducedMessage = document.createElement("span");
    this.reducedMessage.className = "lcl-msg-reduced";
    this.reducedMessage.setAttribute("aria-hidden", "true");
    this.reducedMessage.textContent = "Chargement…";
    messages.appendChild(this.reducedMessage);
    dialog.appendChild(messages);

    this.statusSub = document.createElement("p");
    this.statusSub.className = "lcl-status-sub";
    this.statusSub.textContent = "Bonne dégustation, votre espace est prêt.";
    this.statusSub.hidden = true;
    dialog.appendChild(this.statusSub);

    this.actions = document.createElement("div");
    this.actions.className = "lcl-actions";
    this.actions.hidden = !this.options.cancellable;
    this.retryButton = document.createElement("button");
    this.retryButton.className = "lcl-btn lcl-btn--primary lcl-action lcl-action-retry";
    this.retryButton.type = "button";
    this.retryButton.textContent = "Réessayer";
    this.retryButton.hidden = true;
    this.retryButton.addEventListener("click", () => this.retry());
    this.actions.appendChild(this.retryButton);

    this.cancelButton = document.createElement("button");
    this.cancelButton.className = "lcl-btn lcl-btn--secondary lcl-action lcl-action-secondary";
    this.cancelButton.type = "button";
    this.cancelButton.textContent = "Annuler";
    this.cancelButton.hidden = !this.options.cancellable;
    this.cancelButton.addEventListener("click", () => this.cancel());
    this.actions.appendChild(this.cancelButton);
    dialog.appendChild(this.actions);

    this.overlay = document.createElement("div");
    this.overlay.className = "lcl-backdrop";
    this.overlay.setAttribute("aria-busy", "true");
    this.overlay.appendChild(dialog);
    document.body.appendChild(this.overlay);
    this.dialog = dialog;

    document.addEventListener("keydown", this.handleKeydown);
    window.addEventListener("offline", this.handleOffline);
    window.addEventListener("online", this.handleOnline);
    this.connectivityListeners = true;
    dialog.focus({ preventScroll: true });

    if (this.errorState) {
      this.renderError();
      this.scheduleErrorClose();
    } else {
      if (this.hasProgress) this.setProgress(this.progress);
      else this.setIndeterminate();
      this.resetTimeout();
      if (this.options.funnyMessages && !this.prefersReducedMotion()) this.startMessageRotation();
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
      this.progressBar.parentElement.setAttribute("role", "progressbar");
      this.progressBar.parentElement.setAttribute("aria-valuemin", "0");
      this.progressBar.parentElement.setAttribute("aria-valuemax", "100");
      this.progressBar.parentElement.setAttribute("aria-valuenow", String(Math.round(this.progress)));
      this.percentLabel.textContent = `${Math.round(this.progress)} %`;
      this.setLiquidLevel(this.progress);
      this.dialog.classList.toggle("lcl-indeterminate", false);
      this.dialog.classList.toggle("lcl-filled", this.progress > 0);
      this.dialog.classList.toggle("lcl-ready", isReady);
      this.dialog.classList.toggle("lcl-pouring", !isReady);
      this.dialog.classList.toggle("lcl-modal--loading", !isReady);
      this.dialog.classList.toggle("lcl-modal--done", isReady);
      this.statusSub.hidden = !isReady;
      this.actions.hidden = isReady || !this.options.cancellable;
      this.cancelButton.hidden = isReady || !this.options.cancellable;
      this.retryButton.hidden = true;
      this.setStatusMessage(isReady
        ? this.options.doneMessage || "Café prêt ☕"
        : this.prefersReducedMotion()
          ? "Chargement…"
          : this.options.message || "Préparation de votre café…");
      this.updateIllustrationLabel();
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
      this.dialog.classList.remove("lcl-error", "lcl-ready", "lcl-indeterminate", "lcl-modal--error", "lcl-modal--done");
      this.dialog.classList.add("lcl-active", "lcl-pouring", "lcl-modal--loading");
    }
    if (this.retryButton) this.retryButton.hidden = true;
    if (this.cancelButton) this.cancelButton.hidden = !this.options.cancellable;
    if (this.actions) this.actions.hidden = !this.options.cancellable;
    if (this.statusSub) this.statusSub.hidden = true;
    this.setProgress(0);
    if (this.dialog) this.dialog.focus({ preventScroll: true });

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
    this.statusSub = null;
    this.reducedMessage = null;
    this.actions = null;
    this.illustration = null;
    this.progressFill = null;
    this.progressBar = null;
    this.percentLabel = null;
    this.liquid = null;
    this.cup = null;
    this.dripStartY = null;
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
    if (this.isFinishing || (showDoneMessage && this.errorState)) return this;
    this.clearTimers();
    this.removeConnectivityListeners();
    if (!this.overlay) return this;

    if (this.retryButton) this.retryButton.hidden = true;
    if (this.cancelButton) this.cancelButton.hidden = true;
    if (this.actions) this.actions.hidden = true;
    if (this.dialog) this.dialog.focus({ preventScroll: true });

    if (showDoneMessage) {
      this.errorState = false;
      this.errorText = "";
      this.errorValue = null;
      if (this.dialog) this.dialog.classList.remove("lcl-error", "lcl-modal--error");
      this.progress = 0;
      this.hasProgress = true;
      this.setProgress(100);
      this.status.setAttribute("role", "status");
      this.status.setAttribute("aria-live", "polite");
      this.status.textContent = this.options.doneMessage || "Café prêt ☕";
    }

    this.isFinishing = true;
    this.overlay.setAttribute("aria-busy", "false");
    const delay = Math.max(0, Number(this.options.closeDelay ?? 1800) || 0);
    this.closeTimer = window.setTimeout(() => this.close(), delay);
    return this;
  }

  resetTimeout() {
    this.clearTimeoutTimers();
    if (!this.overlay || this.errorState || this.progress >= 100) return;

    const timeout = Number(this.options.timeout ?? 0);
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

    this.dialog.classList.remove("lcl-pouring", "lcl-ready", "lcl-indeterminate", "lcl-modal--loading", "lcl-modal--done");
    this.dialog.classList.add("lcl-error", "lcl-modal--error");
    this.overlay.setAttribute("aria-busy", "false");
    this.progress = this.hasProgress && this.progress > 0 ? this.progress : 35;
    this.hasProgress = true;
    this.progressBar.parentElement.setAttribute("role", "progressbar");
    this.progressBar.parentElement.setAttribute("aria-valuemin", "0");
    this.progressBar.parentElement.setAttribute("aria-valuemax", "100");
    this.progressBar.parentElement.setAttribute("aria-valuenow", String(Math.round(this.progress)));
    this.percentLabel.textContent = `${Math.round(this.progress)} %`;
    this.setLiquidLevel(this.progress);
    this.statusSub.hidden = true;
    this.actions.hidden = false;
    this.updateIllustrationLabel();

    this.status.setAttribute("role", "alert");
    this.status.setAttribute("aria-live", "assertive");
    const icon = createSvgElement("svg", {
      class: "lcl-error-icon",
      viewBox: "0 0 24 24",
      fill: "none",
    });
    icon.setAttribute("aria-hidden", "true");
    appendSvg(icon, "path", {
      d: "M12 3.2 2.4 20h19.2L12 3.2Z",
      stroke: "currentColor",
      "stroke-width": "2",
      "stroke-linejoin": "round",
    });
    appendSvg(icon, "path", {
      d: "M12 9.5v4.5",
      stroke: "currentColor",
      "stroke-width": "2",
      "stroke-linecap": "round",
    });
    appendSvg(icon, "circle", { cx: "12", cy: "16.8", r: "1.1", fill: "currentColor" });
    this.status.replaceChildren(icon, document.createTextNode(this.errorText));

    this.retryButton.hidden = false;
    this.cancelButton.hidden = !this.options.cancellable;
    this.retryButton.focus({ preventScroll: true });
  }

  setStatusMessage(message) {
    if (!this.status) return;
    this.status.setAttribute("role", "status");
    this.status.setAttribute("aria-live", "polite");
    this.status.textContent = message;
    this.status.classList.remove("lcl-message-change");
    void this.status.offsetWidth;
    this.status.classList.add("lcl-message-change");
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
    const delay = Math.max(0, Number(this.options.closeDelay ?? 1800) || 0);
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
      viewBox: "0 0 280 220",
      role: "img",
      "aria-label": "Machine à café Litha Espresso en train de remplir une tasse",
    });
    const defs = appendSvg(svg, "defs");
    const bodyGradientId = `${this.instanceId}-machine-gradient`;
    const metalGradientId = `${this.instanceId}-metal-gradient`;
    const shadowGradientId = `${this.instanceId}-shadow-gradient`;
    const cupClipId = `${this.instanceId}-cup-clip`;
    const bodyGradient = appendSvg(defs, "linearGradient", {
      id: bodyGradientId, x1: "0%", y1: "0%", x2: "100%", y2: "100%",
    });
    appendSvg(bodyGradient, "stop", { offset: "0%", "stop-color": "var(--lcl-machine)" });
    appendSvg(bodyGradient, "stop", { offset: "100%", "stop-color": "var(--lcl-accent)" });
    const metalGradient = appendSvg(defs, "linearGradient", {
      id: metalGradientId, x1: "0%", y1: "0%", x2: "0%", y2: "100%",
    });
    appendSvg(metalGradient, "stop", { offset: "0%", "stop-color": "#EAECEE" });
    appendSvg(metalGradient, "stop", { offset: "50%", "stop-color": "#CFD5D8" });
    appendSvg(metalGradient, "stop", { offset: "100%", "stop-color": "#AEB7BC" });
    const shadowGradient = appendSvg(defs, "radialGradient", {
      id: shadowGradientId, cx: "50%", cy: "50%", r: "50%",
    });
    appendSvg(shadowGradient, "stop", {
      offset: "0%", "stop-color": "var(--lcl-accent)", "stop-opacity": ".28",
    });
    appendSvg(shadowGradient, "stop", {
      offset: "100%", "stop-color": "var(--lcl-accent)", "stop-opacity": "0",
    });

    const isLong = this.drink === "long";
    const cup = isLong
      ? { outline: "M121 138 L167 138 L161 179 Q144 182 127 179 Z", clip: "M124 140 L164 140 L159 175 Q144 178 129 175 Z", top: 140, base: 180 }
      : { outline: "M121 146 L167 146 L161 179 Q144 182 127 179 Z", clip: "M124 148 L164 148 L159 175 Q144 178 129 175 Z", top: 148, base: 180 };
    const clip = appendSvg(defs, "clipPath", { id: cupClipId });
    appendSvg(clip, "path", { d: cup.clip });
    const dripStartY = 127;

    appendSvg(svg, "ellipse", {
      cx: "144", cy: "204", rx: "92", ry: "10", fill: `url(#${shadowGradientId})`,
    });

    const smoke = (className, circles) => {
      const group = appendSvg(svg, "g", { class: className, fill: "#9CA3AF" });
      circles.forEach(({ cx, cy, r }) => appendSvg(group, "circle", { cx, cy, r }));
    };
    smoke("lcl-smoke lcl-smoke--1", [
      { cx: 136, cy: 18, r: 7 }, { cx: 144, cy: 15, r: 8.5 }, { cx: 152, cy: 19, r: 6.5 },
    ]);
    smoke("lcl-smoke lcl-smoke--2", [
      { cx: 164, cy: 16, r: 6 }, { cx: 171, cy: 13, r: 7.5 },
    ]);
    smoke("lcl-smoke lcl-smoke--3", [
      { cx: 118, cy: 18, r: 5.5 }, { cx: 125, cy: 15, r: 6.5 },
    ]);

    // Machine, réservoir latéral, commandes, porte-filtre double et égouttoir.
    const machine = appendSvg(svg, "g", { class: "lcl-machine-body" });
    appendSvg(machine, "rect", {
      x: 34, y: 52, width: 32, height: 126, rx: 8, fill: "#DCEEF5",
      stroke: "var(--lcl-accent)", "stroke-width": 2,
    });
    appendSvg(machine, "rect", {
      x: 37, y: isLong ? 82 : 76, width: 26, height: isLong ? 92 : 98, rx: 5,
      fill: "#A9D6E5", "fill-opacity": ".65",
    });
    appendSvg(machine, "path", {
      d: `M38 ${isLong ? 84 : 78} Q50 ${isLong ? 81 : 75} 62 ${isLong ? 84 : 78}`,
      fill: "none", stroke: "#FFFFFF", "stroke-width": 1.5, "stroke-opacity": ".8",
    });
    appendSvg(machine, "rect", {
      x: 40, y: 58, width: 4, height: 110, rx: 2, fill: "#FFFFFF", "fill-opacity": ".55",
    });
    appendSvg(machine, "rect", {
      x: 32, y: 48, width: 36, height: 7, rx: 3.5, fill: "var(--lcl-accent)",
    });
    appendSvg(machine, "rect", {
      x: 76, y: 94, width: 136, height: 90, rx: 6, fill: "var(--lcl-accent)",
    });
    appendSvg(machine, "rect", { x: 84, y: 100, width: 120, height: 80, rx: 4, fill: "#0F4220" });
    appendSvg(machine, "rect", {
      x: 74, y: 24, width: 140, height: 14, rx: 6, fill: `url(#${metalGradientId})`,
    });
    appendSvg(machine, "line", {
      x1: 88, y1: 28, x2: 200, y2: 28, stroke: "#FFFFFF", "stroke-width": 1.5, "stroke-opacity": ".7",
    });
    appendSvg(machine, "rect", {
      x: 62, y: 34, width: 164, height: 68, rx: 18, fill: `url(#${bodyGradientId})`,
    });
    appendSvg(machine, "path", {
      d: "M80 39 H208", fill: "none", stroke: "var(--lcl-machine)",
      "stroke-width": 2, "stroke-linecap": "round", "stroke-opacity": ".7",
    });
    const machineLabel = appendSvg(machine, "text", {
      x: 144, y: 52, "text-anchor": "middle", "font-family": "system-ui, sans-serif",
      "font-size": 10.5, "font-weight": 700, "letter-spacing": ".9",
      fill: "var(--lcl-bg)", "fill-opacity": ".95",
    });
    machineLabel.textContent = "Litha Espresso";

    appendSvg(machine, "rect", {
      x: 92, y: 60, width: 104, height: 28, rx: 11,
      fill: "#0F4220", stroke: "var(--lcl-machine)", "stroke-width": 1,
    });
    appendSvg(machine, "circle", { cx: 114, cy: 74, r: 7.5, fill: `url(#${metalGradientId})` });
    appendSvg(machine, "circle", { cx: 114, cy: 74, r: 4, fill: "var(--lcl-accent)", "fill-opacity": ".55" });
    appendSvg(machine, "circle", { cx: 138, cy: 74, r: 7.5, fill: `url(#${metalGradientId})` });
    appendSvg(machine, "circle", { cx: 138, cy: 74, r: 4.5, fill: "var(--lcl-machine)" });
    appendSvg(machine, "circle", { class: "lcl-led", cx: 172, cy: 74, r: 5.5 });

    appendSvg(machine, "rect", {
      x: 120, y: 100, width: 48, height: 10, rx: 3, fill: `url(#${metalGradientId})`,
    });
    appendSvg(machine, "path", {
      d: "M122 110 H166 L161 121 Q144 124 127 121 Z", fill: "#8C969C",
    });
    appendSvg(machine, "path", {
      d: "M164 114 L216 119 C221 120 221 127 215 127 L163 120 Z", fill: "#2A2E2B",
    });
    appendSvg(machine, "rect", {
      x: 163, y: 113, width: 10, height: 7, rx: 2, fill: `url(#${metalGradientId})`,
    });
    appendSvg(machine, "path", {
      d: "M134 121 H139 L138 128 H135 Z M149 121 H154 L153 128 H150 Z",
      fill: "#687075",
    });
    appendSvg(machine, "rect", {
      x: 54, y: 182, width: 180, height: 18, rx: 8, fill: `url(#${bodyGradientId})`,
    });
    appendSvg(machine, "rect", {
      x: 70, y: 179, width: 148, height: 6, rx: 3, fill: `url(#${metalGradientId})`,
    });
    const grate = appendSvg(machine, "g", {
      stroke: "#5E686D", "stroke-width": 1.5, "stroke-linecap": "round",
    });
    [[86, 100], [112, 126], [138, 152], [164, 178], [190, 204]].forEach(([x1, x2]) => {
      appendSvg(grate, "line", { x1, y1: 182, x2, y2: 182 });
    });

    // Les deux becs produisent chacun une goutte, légèrement décalée.
    appendSvg(svg, "path", {
      class: "lcl-drop lcl-drop--left",
      d: "M136.5 127 C136.5 127 140 132 140 134.5 A3.5 3.5 0 1 1 133 134.5 C133 132 136.5 127 136.5 127 Z",
      fill: "var(--lcl-coffee)",
    });
    appendSvg(svg, "path", {
      class: "lcl-drop lcl-drop--right",
      d: "M151.5 127 C151.5 127 155 132 155 134.5 A3.5 3.5 0 1 1 148 134.5 C148 132 151.5 127 151.5 127 Z",
      fill: "var(--lcl-coffee)",
    });

    // Verre transparent, clip du liquide et reflets du design Stitch.
    const cupGroup = appendSvg(svg, "g", { class: "lcl-cup-group" });
    const handlePath = isLong
      ? "M164 142 C180 142 180 174 161 174"
      : "M164 152 C178 152 178 171 161 171";
    appendSvg(cupGroup, "path", {
      d: handlePath, fill: "none", stroke: "#DCE8EC", "stroke-width": 4.5, "stroke-linecap": "round",
    });
    appendSvg(cupGroup, "path", {
      d: handlePath, fill: "none", stroke: "#FFFFFF", "stroke-width": 1.5,
      "stroke-linecap": "round", "stroke-opacity": ".7",
    });
    appendSvg(cupGroup, "path", {
      d: cup.outline, fill: "#FFFFFF", "fill-opacity": ".35",
      stroke: "#D4E4E8", "stroke-width": 2, "stroke-linejoin": "round",
    });

    const liquidClip = appendSvg(cupGroup, "g", { "clip-path": `url(#${cupClipId})` });
    this.liquid = appendSvg(liquidClip, "g", { class: "lcl-coffee-level" });
    appendSvg(this.liquid, "rect", {
      x: 122, y: cup.top, width: 44, height: cup.base - cup.top + 2,
      fill: "var(--lcl-coffee)",
    });
    const surfaceLayer = appendSvg(liquidClip, "g", { class: "lcl-crema-layer" });
    appendSvg(surfaceLayer, "path", {
      class: "lcl-crema-wave",
      d: `M118 ${cup.top} Q131 ${cup.top - 2.5} 144 ${cup.top} T170 ${cup.top} L170 ${cup.top + 5.5} H118 Z`,
      fill: "var(--lcl-cream)",
    });
    appendSvg(surfaceLayer, "path", {
      class: "lcl-cappuccino-foam",
      d: `M118 ${cup.top} Q128 ${cup.top - 4} 138 ${cup.top} Q148 ${cup.top - 4} 158 ${cup.top} T170 ${cup.top} L170 ${cup.top + 11} H118 Z`,
      fill: "#FEF6EC",
    });

    appendSvg(cupGroup, "ellipse", {
      class: "lcl-ripple lcl-ripple--left", cx: 136.5, cy: cup.base,
      rx: 6, ry: 2, fill: "none", stroke: "#FEF6EC", "stroke-width": 1.3,
    });
    appendSvg(cupGroup, "ellipse", {
      class: "lcl-ripple lcl-ripple--right", cx: 151.5, cy: cup.base,
      rx: 6, ry: 2, fill: "none", stroke: "#FEF6EC", "stroke-width": 1.3,
    });
    appendSvg(cupGroup, "path", {
      d: "M126 150 L130 174", fill: "none", stroke: "#FFFFFF",
      "stroke-width": 2.5, "stroke-linecap": "round", "stroke-opacity": ".55",
    });
    appendSvg(cupGroup, "path", {
      d: "M157 151 L155 166", fill: "none", stroke: "#FFFFFF",
      "stroke-width": 1.4, "stroke-linecap": "round", "stroke-opacity": ".35",
    });
    appendSvg(cupGroup, "ellipse", {
      cx: 144, cy: cup.top, rx: 22, ry: 2.2, fill: "none",
      stroke: "#FFFFFF", "stroke-width": 1.4, "stroke-opacity": ".7",
    });

    const steamGroup = appendSvg(svg, "g", {
      fill: "none", stroke: "#FEF6EC", "stroke-width": 2, "stroke-linecap": "round",
      transform: isLong ? "translate(0 -8)" : "",
    });
    [
      { className: "lcl-steam-line lcl-steam-line--1", d: "M132 142 Q129 135 133 129 T131 118" },
      { className: "lcl-steam-line lcl-steam-line--2", d: "M144 141 Q148 134 143 127 T145 115" },
      { className: "lcl-steam-line lcl-steam-line--3", d: "M156 142 Q153 135 157 129 T155 118" },
    ].forEach(({ className, d }) => appendSvg(steamGroup, "path", { class: className, d }));

    // Grains de café et éclats apparaissent uniquement dans les états adaptés.
    [
      { transform: "translate(24 190) rotate(-18)", className: "lcl-bean-bounce lcl-bean-bounce--1", fill: "var(--lcl-coffee)" },
      { transform: "translate(38 196) rotate(22)", className: "lcl-bean-bounce lcl-bean-bounce--2", fill: "#522B18" },
      { transform: "translate(248 193) rotate(-12)", className: "lcl-bean-bounce lcl-bean-bounce--3", fill: "var(--lcl-coffee)" },
    ].forEach(({ transform, className, fill }) => {
      const bean = appendSvg(svg, "g", { transform });
      const animatedBean = appendSvg(bean, "g", { class: className });
      appendSvg(animatedBean, "ellipse", { cx: 0, cy: 0, rx: 5.2, ry: 3.6, fill });
      appendSvg(animatedBean, "path", {
        d: "M-3.8 0 Q0 -1.4 3.8 0", fill: "none", stroke: "#3E2012",
        "stroke-width": 1.1, "stroke-linecap": "round",
      });
    });
    [
      { transform: "translate(106 138)", className: "lcl-burst lcl-burst--1", radius: 7 },
      { transform: "translate(182 136)", className: "lcl-burst lcl-burst--2", radius: 6 },
    ].forEach(({ transform, className, radius }) => {
      const burst = appendSvg(svg, "g", { transform });
      appendSvg(burst, "path", {
        class: className,
        d: `M0 -${radius} L${radius * .25} -${radius * .25} L${radius} 0 L${radius * .25} ${radius * .25} L0 ${radius} L-${radius * .25} ${radius * .25} L-${radius} 0 L-${radius * .25} -${radius * .25} Z`,
        fill: "#F59E0B",
      });
    });
    [
      { transform: "translate(100 164) rotate(-24)", className: "lcl-burst lcl-burst--3", fill: "var(--lcl-coffee)" },
      { transform: "translate(188 162) rotate(20)", className: "lcl-burst lcl-burst--4", fill: "#522B18" },
    ].forEach(({ transform, className, fill }) => {
      const burst = appendSvg(svg, "g", { transform });
      const bean = appendSvg(burst, "g", { class: className });
      appendSvg(bean, "ellipse", { cx: 0, cy: 0, rx: 5, ry: 3.4, fill });
      appendSvg(bean, "path", {
        d: "M-3.5 0 Q0 -1.2 3.5 0", fill: "none", stroke: "#3E2012",
        "stroke-width": 1.1, "stroke-linecap": "round",
      });
    });

    this.cup = cup;
    this.dripStartY = dripStartY;
    this.illustration = svg;
    dialog.appendChild(svg);
    dialog.style.setProperty("--lcl-fall", `${Math.max(0, cup.base - dripStartY)}px`);
    dialog.style.setProperty("--lcl-crema-start-y", `${(cup.base - cup.top) * 0.88}px`);
    dialog.style.setProperty("--lcl-crema-end-y", `${(cup.base - cup.top) * 0.35}px`);
  }

  updateIllustrationLabel() {
    if (!this.illustration) return;
    const label = this.errorState
      ? "Machine à café en panne avec un nuage de fumée grise"
      : this.progress >= 100
        ? "Tasse de café pleine et fumante"
        : "Machine à café Litha Espresso en train de remplir une tasse";
    this.illustration.setAttribute("aria-label", label);
  }

  setLiquidLevel(progress) {
    if (!this.liquid || !this.cup) return;
    const fraction = progress / 100;
    const surfaceY = this.cup.base - (this.cup.base - this.cup.top) * fraction;
    this.dialog.style.setProperty("--lcl-progress", String(fraction));
    this.dialog.style.setProperty(
      "--lcl-fall",
      `${Math.max(0, surfaceY - this.dripStartY)}px`,
    );
    this.dialog.style.setProperty("--lcl-ripple-y", `${surfaceY - this.cup.base}px`);
    this.dialog.style.setProperty("--lcl-crema-y", `${surfaceY - this.cup.top}px`);
  }

  setIndeterminate() {
    if (!this.overlay) return;
    const track = this.progressBar.parentElement;
    track.setAttribute("role", "progressbar");
    track.setAttribute("aria-valuemin", "0");
    track.setAttribute("aria-valuemax", "100");
    track.removeAttribute("aria-valuenow");
    this.progressBar.style.removeProperty("transform");
    this.setLiquidLevel(this.progress);
    this.dialog.classList.add("lcl-indeterminate");
    this.dialog.classList.remove("lcl-ready");
    this.dialog.classList.add("lcl-modal--loading");
    this.dialog.classList.remove("lcl-modal--done");
    this.dialog.classList.add("lcl-pouring");
  }

  startMessageRotation() {
    if (this.messageTimer !== null || this.progress >= 100 || this.prefersReducedMotion()) return;
    const supplied = Array.isArray(this.options.messages)
      ? this.options.messages.filter((message) => typeof message === "string")
      : [];
    const messages = supplied.length ? supplied : DEFAULT_MESSAGES;
    if (!messages.length) return;

    this.messageIndex = -1;
    this.messageTimer = window.setInterval(() => {
      if (!this.status || !this.overlay || this.progress >= 100) return;
      if (this.prefersReducedMotion()) {
        this.status.textContent = "Chargement…";
        return;
      }
      this.messageIndex = (this.messageIndex + 1) % messages.length;
      this.setStatusMessage(messages[this.messageIndex]);
    }, 3000);
  }

  prefersReducedMotion() {
    return typeof window !== "undefined"
      && typeof window.matchMedia === "function"
      && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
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
      this.dialog.focus({ preventScroll: true });
      return;
    }
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (event.shiftKey && (document.activeElement === first || document.activeElement === this.dialog)) {
      event.preventDefault();
      last.focus({ preventScroll: true });
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus({ preventScroll: true });
    }
  }

  close() {
    if (!this.overlay) return;
    this.clearTimers();
    this.removeKeyListener();
    this.removeConnectivityListeners();
    this.isFinishing = true;
    this.overlay.classList.add("lcl-closing");
    if (this.dialog) this.dialog.classList.add("lcl-modal--closing");
    this.removeTimer = window.setTimeout(() => {
      if (this.overlay) this.overlay.remove();
      this.overlay = null;
      this.dialog = null;
      this.status = null;
      this.statusSub = null;
      this.reducedMessage = null;
      this.actions = null;
      this.illustration = null;
      this.progressFill = null;
      this.progressBar = null;
      this.percentLabel = null;
      this.liquid = null;
      this.cup = null;
      this.dripStartY = null;
      this.retryButton = null;
      this.cancelButton = null;
      this.restoreFocus();
      this.hasProgress = false;
      this.progress = 0;
      this.errorState = false;
      this.errorText = "";
      this.errorValue = null;
      this.isFinishing = false;
    }, 280);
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
