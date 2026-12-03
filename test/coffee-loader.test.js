// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { CoffeeLoader } from "../src/index.js";
import { createProgressSimulation } from "../demo/simulation.js";

afterEach(() => {
  document.body.replaceChildren();
  document.getElementById("lcl-style")?.remove();
  vi.restoreAllMocks();
  vi.useRealTimers();
});

it("fait tourner un seul message accessible toutes les trois secondes", () => {
  vi.useFakeTimers();
  const loader = new CoffeeLoader({
    message: "Démarrage…",
    funnyMessages: true,
    messages: ["Premier message", "Deuxième message"],
    timeout: 0,
  });

  loader.start();

  const status = document.querySelector(".lcl-status");
  expect(status.getAttribute("aria-live")).toBe("polite");
  expect(status.textContent).toBe("Démarrage…");
  vi.advanceTimersByTime(2999);
  expect(status.textContent).toBe("Démarrage…");
  vi.advanceTimersByTime(1);
  expect(status.textContent).toBe("Premier message");
  vi.advanceTimersByTime(3000);
  expect(status.textContent).toBe("Deuxième message");
  loader.destroy();
});

describe("CoffeeLoader", () => {
  it("crée une modale accessible au démarrage", () => {
    const loader = new CoffeeLoader();

    loader.start();

    expect(document.querySelector('[role="dialog"][aria-modal="true"]')).not.toBeNull();
    expect(document.querySelector(".lcl-backdrop > .lcl-modal")).not.toBeNull();
    expect(document.querySelector('[role="status"]')).not.toBeNull();
    expect(document.querySelector('[role="progressbar"]').hasAttribute("aria-valuenow")).toBe(false);
    expect(document.querySelector(".lcl-visual")).not.toBeNull();
    expect(document.querySelector(".lcl-visual").getAttribute("viewBox")).toBe("0 0 280 220");
    expect(document.querySelectorAll(".lcl-machine-body")).toHaveLength(1);
    expect(document.querySelectorAll(".lcl-drop")).toHaveLength(2);
    expect(document.querySelectorAll(".lcl-steam-line")).toHaveLength(3);
    expect(document.querySelector(".lcl-coffee-level").contains(document.querySelector(".lcl-crema-wave"))).toBe(false);
    expect(document.querySelectorAll(".lcl-msg-item")).toHaveLength(0);
    expect(document.querySelector("#lcl-style")).not.toBeNull();
    expect(document.querySelector('[role="dialog"]').style.getPropertyValue("--lcl-machine")).toBe("#006638");
    expect(document.querySelector('[role="dialog"]').style.getPropertyValue("--lcl-accent")).toBe("#165C2E");
    expect(document.querySelector('[role="dialog"]').style.getPropertyValue("--lcl-bg")).toBe("#FEF6EC");
    expect(document.querySelector('[role="dialog"]').style.getPropertyValue("--lcl-text")).toBe("#333333");
    expect(document.querySelector('[role="dialog"]').style.getPropertyValue("--lcl-cream")).toBe("#E6C18A");
    loader.destroy();
  });

  it("borne la progression et met à jour la barre accessible", () => {
    const loader = new CoffeeLoader();
    loader.setProgress(140).start();

    const progress = document.querySelector('[role="progressbar"]');
    expect(progress.getAttribute("aria-valuenow")).toBe("100");
    expect(loader.dialog.classList.contains("lcl-modal--done")).toBe(true);
    expect(loader.dialog.style.getPropertyValue("--lcl-progress")).toBe("1");
    expect(loader.dialog.style.getPropertyValue("--lcl-fall")).toBe("21px");
    expect(loader.dialog.style.getPropertyValue("--lcl-ripple-y")).toBe("-32px");
    expect(loader.dialog.style.getPropertyValue("--lcl-crema-y")).toBe("0px");

    loader.setProgress(-20);
    expect(progress.getAttribute("aria-valuenow")).toBe("0");
    expect(loader.dialog.classList.contains("lcl-modal--loading")).toBe(true);
    expect(loader.dialog.style.getPropertyValue("--lcl-progress")).toBe("0");
    expect(loader.dialog.style.getPropertyValue("--lcl-fall")).toBe("53px");
    expect(loader.dialog.style.getPropertyValue("--lcl-ripple-y")).toBe("0px");
    expect(loader.dialog.style.getPropertyValue("--lcl-crema-y")).toBe("32px");
    loader.destroy();
  });

  it("termine et ferme la modale après le délai configuré", () => {
    vi.useFakeTimers();
    const loader = new CoffeeLoader({ closeDelay: 10 });
    loader.start().stop();

    expect(document.querySelector('[role="status"]').textContent).toBe("Café prêt ☕");
    expect(document.querySelector('[role="progressbar"]').getAttribute("aria-valuenow")).toBe("100");

    vi.advanceTimersByTime(290);
    expect(document.querySelector('[role="dialog"]')).toBeNull();

    const defaultDelayLoader = new CoffeeLoader({ timeout: 0 });
    defaultDelayLoader.start().stop();
    vi.advanceTimersByTime(1799);
    expect(document.querySelector('[role="dialog"]')).not.toBeNull();
    vi.advanceTimersByTime(1);
    expect(defaultDelayLoader.dialog.classList.contains("lcl-modal--closing")).toBe(true);
    vi.advanceTimersByTime(280);
    expect(document.querySelector('[role="dialog"]')).toBeNull();
  });

  it("ne crée pas de doublon lorsque start est appelé deux fois", () => {
    const loader = new CoffeeLoader();

    loader.start().start();

    expect(document.querySelectorAll('[role="dialog"]')).toHaveLength(1);
    loader.destroy();
  });

  it("désactive le timeout par défaut", () => {
    vi.useFakeTimers();
    const loader = new CoffeeLoader();

    loader.start();
    vi.advanceTimersByTime(20000);

    expect(document.querySelector('[role="alert"]')).toBeNull();
    expect(document.querySelector('[role="dialog"]')).not.toBeNull();
    loader.destroy();
  });

  it("tolère setProgress et stop avant start", () => {
    const loader = new CoffeeLoader();

    expect(() => loader.setProgress(25).stop()).not.toThrow();
    expect(document.querySelector('[role="dialog"]')).toBeNull();

    loader.start();
    expect(document.querySelector('[role="progressbar"]').getAttribute("aria-valuenow")).toBe("25");
    loader.destroy();
  });

  it("accepte les couleurs personnalisées du composant", () => {
    const loader = new CoffeeLoader({
      machineColor: "#123456",
      accentColor: "#234567",
      backgroundColor: "#345678",
      textColor: "#456789",
      okColor: "#56789A",
      warmColor: "#6789AB",
      warmGlowColor: "#789ABC",
      errorColor: "#89ABCD",
      textMutedColor: "#9ABCDE",
    });

    loader.start();

    expect(loader.dialog.style.getPropertyValue("--lcl-machine")).toBe("#123456");
    expect(loader.dialog.style.getPropertyValue("--lcl-accent")).toBe("#234567");
    expect(loader.dialog.style.getPropertyValue("--lcl-bg")).toBe("#345678");
    expect(loader.dialog.style.getPropertyValue("--lcl-text")).toBe("#456789");
    expect(loader.dialog.style.getPropertyValue("--lcl-ok")).toBe("#56789A");
    expect(loader.dialog.style.getPropertyValue("--lcl-warm")).toBe("#6789AB");
    expect(loader.dialog.style.getPropertyValue("--lcl-warm-glow")).toBe("#789ABC");
    expect(loader.dialog.style.getPropertyValue("--lcl-error")).toBe("#89ABCD");
    expect(loader.dialog.style.getPropertyValue("--lcl-text-muted")).toBe("#9ABCDE");
    loader.destroy();
  });

  it("affiche une erreur accessible sans interpréter le message comme du HTML", () => {
    const onError = vi.fn();
    const loader = new CoffeeLoader({ onError, timeout: 0 });
    const message = "<img src=x onerror=alert(1)>";

    loader.start().error(message);

    const alert = document.querySelector('[role="alert"]');
    expect(alert).not.toBeNull();
    expect(alert.textContent).toContain(message);
    expect(alert.querySelector("img")).toBeNull();
    expect(alert.querySelectorAll(".lcl-error-icon path")).toHaveLength(2);
    expect(document.activeElement).toBe(loader.retryButton);
    expect(loader.dialog.classList.contains("lcl-error")).toBe(true);
    expect(loader.dialog.classList.contains("lcl-modal--error")).toBe(true);
    expect(document.querySelector('[role="progressbar"]').getAttribute("aria-valuenow")).toBe("35");
    expect(onError).toHaveBeenCalledWith(expect.objectContaining({ message }));
    loader.destroy();
  });

  it("conserve l'erreur jusqu'à retry malgré start, setProgress et stop", () => {
    const loader = new CoffeeLoader({ timeout: 0 });

    loader.start().error("Erreur persistante");
    window.dispatchEvent(new Event("online"));
    loader.setProgress(90).start().stop();

    expect(loader.dialog.classList.contains("lcl-modal--error")).toBe(true);
    expect(loader.progress).toBe(35);
    expect(document.querySelector('[role="alert"]').textContent).toContain("Erreur persistante");

    loader.retry();

    expect(loader.dialog.classList.contains("lcl-modal--loading")).toBe(true);
    expect(document.querySelector('[role="alert"]')).toBeNull();
    expect(document.querySelector('[role="status"]')).not.toBeNull();
    loader.destroy();
  });

  it("annule les timers de simulation de démo à l'apparition d'une erreur", () => {
    vi.useFakeTimers();
    let simulation;
    const loader = new CoffeeLoader({
      timeout: 0,
      onError: () => simulation.cancel(),
    });
    const setInterval = vi.spyOn(window, "setInterval");
    const setTimeout = vi.spyOn(window, "setTimeout");
    const clearInterval = vi.spyOn(window, "clearInterval");
    const clearTimeout = vi.spyOn(window, "clearTimeout");
    const setProgress = vi.fn((progress) => loader.setProgress(progress));
    const stop = vi.fn(() => loader.stop());
    simulation = createProgressSimulation({
      setProgress,
      stop,
      onProgress: vi.fn(),
    });

    loader.start();
    const setIntervalIndex = setInterval.mock.results.length;
    const setTimeoutIndex = setTimeout.mock.results.length;
    simulation.start();
    const intervalId = setInterval.mock.results[setIntervalIndex].value;
    const timeoutId = setTimeout.mock.results[setTimeoutIndex].value;
    const progressCallsBeforeError = setProgress.mock.calls.length;

    loader.error("Erreur de démonstration");

    expect(simulation.active).toBe(false);
    expect(clearInterval).toHaveBeenCalledWith(intervalId);
    expect(clearTimeout).toHaveBeenCalledWith(timeoutId);
    vi.advanceTimersByTime(8000);
    expect(setProgress).toHaveBeenCalledTimes(progressCallsBeforeError);
    expect(stop).not.toHaveBeenCalled();
    expect(loader.dialog.classList.contains("lcl-modal--error")).toBe(true);
    expect(document.querySelector('[role="alert"]').textContent).toContain("Erreur de démonstration");
    loader.destroy();
  });

  it("affiche le message lent à 70 % et passe en erreur au timeout", () => {
    vi.useFakeTimers();
    const onError = vi.fn();
    const loader = new CoffeeLoader({
      timeout: 1000,
      errorMessages: ["La machine a besoin d'un café."],
      onError,
    });

    loader.start();
    vi.advanceTimersByTime(699);
    expect(document.querySelector('[role="alert"]')).toBeNull();

    vi.advanceTimersByTime(1);
    expect(document.querySelector('[role="status"]').textContent).toBe("Ça prend plus de temps que prévu…");

    vi.advanceTimersByTime(300);
    expect(document.querySelector('[role="alert"]').textContent).toContain("La machine a besoin d'un café.");
    expect(onError).toHaveBeenCalledTimes(1);
    loader.destroy();
  });

  it("réinitialise le timeout à chaque progression reçue", () => {
    vi.useFakeTimers();
    const loader = new CoffeeLoader({ timeout: 1000 });

    loader.start();
    vi.advanceTimersByTime(650);
    loader.setProgress(35);
    vi.advanceTimersByTime(699);
    expect(document.querySelector('[role="alert"]')).toBeNull();

    vi.advanceTimersByTime(1);
    expect(document.querySelector('[role="status"]').textContent).toBe("Ça prend plus de temps que prévu…");
    vi.advanceTimersByTime(300);
    expect(document.querySelector('[role="alert"]')).not.toBeNull();
    loader.destroy();
  });

  it("réinitialise le loader et appelle onRetry", () => {
    const onRetry = vi.fn();
    const loader = new CoffeeLoader({ timeout: 0, onRetry });

    loader.start().error("Erreur de test");
    loader.retry();

    expect(loader.progress).toBe(0);
    expect(loader.dialog.classList.contains("lcl-error")).toBe(false);
    expect(document.querySelector('[role="alert"]')).toBeNull();
    expect(document.querySelector('[role="status"]').textContent).toBe("Préparation de votre café…");
    expect(onRetry).toHaveBeenCalledTimes(1);
    loader.destroy();
  });

  it("affiche l'erreur de track et relance la même exception", async () => {
    const onError = vi.fn();
    const error = new Error("Échec réseau");
    const loader = new CoffeeLoader({ timeout: 0, onError });

    await expect(loader.track(Promise.reject(error))).rejects.toBe(error);

    expect(document.querySelector('[role="alert"]').textContent).toContain("Échec réseau");
    expect(onError).toHaveBeenCalledWith(error);
    loader.destroy();
  });

  it("ne traite Échap comme une annulation que si cancellable est activé", () => {
    vi.useFakeTimers();
    const onCancel = vi.fn();
    const loader = new CoffeeLoader({ timeout: 0, onCancel });
    loader.start();
    document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
    expect(document.querySelector('[role="dialog"]')).not.toBeNull();
    expect(onCancel).not.toHaveBeenCalled();
    loader.destroy();

    const cancellableLoader = new CoffeeLoader({ timeout: 0, closeDelay: 0, cancellable: true, onCancel });
    cancellableLoader.start();
    document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
    expect(onCancel).toHaveBeenCalledTimes(1);
    expect(document.querySelector('[role="status"]').textContent).not.toContain("Café prêt");

    vi.advanceTimersByTime(281);
    expect(document.querySelector('[role="dialog"]')).toBeNull();
  });

  it("retire les timers et les listeners dans destroy", () => {
    vi.useFakeTimers();
    const baselineTimers = vi.getTimerCount();
    const removeWindowListener = vi.spyOn(window, "removeEventListener");
    const removeDocumentListener = vi.spyOn(document, "removeEventListener");
    const loader = new CoffeeLoader({ timeout: 1000, funnyMessages: true, cancellable: true });

    loader.start();
    expect(vi.getTimerCount()).toBeGreaterThan(0);
    vi.advanceTimersByTime(1);
    loader.destroy();

    expect(removeWindowListener).toHaveBeenCalledWith("offline", loader.handleOffline);
    expect(removeWindowListener).toHaveBeenCalledWith("online", loader.handleOnline);
    expect(removeDocumentListener).toHaveBeenCalledWith("keydown", loader.handleKeydown);
    expect(vi.getTimerCount()).toBe(baselineTimers);
  });

  it("retire les listeners réseau et les timers d'attente dans stop", () => {
    vi.useFakeTimers();
    const onError = vi.fn();
    const loader = new CoffeeLoader({ timeout: 1000, closeDelay: 10, onError });

    loader.start();
    vi.advanceTimersByTime(1);
    loader.stop();
    window.dispatchEvent(new Event("offline"));

    expect(onError).not.toHaveBeenCalled();
    expect(vi.getTimerCount()).toBe(1);
    vi.advanceTimersByTime(290);
    expect(document.querySelector('[role="dialog"]')).toBeNull();
    expect(vi.getTimerCount()).toBe(0);
  });

  it("passe en erreur lors de l'événement hors ligne", () => {
    const onError = vi.fn();
    const loader = new CoffeeLoader({ timeout: 0, onError });

    loader.start();
    window.dispatchEvent(new Event("offline"));

    expect(document.querySelector('[role="alert"]').textContent).toContain("Connexion internet indisponible.");
    expect(onError).toHaveBeenCalledTimes(1);
    loader.destroy();
  });
});
