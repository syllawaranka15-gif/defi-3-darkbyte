const DURATION = 8000;
const INTERVAL = 250;

export function createProgressSimulation({ setProgress, stop, onProgress }) {
  let intervalId = null;
  let timeoutId = null;
  let elapsed = 0;
  let active = false;

  function clearTimers() {
    if (intervalId !== null) window.clearInterval(intervalId);
    if (timeoutId !== null) window.clearTimeout(timeoutId);
    intervalId = null;
    timeoutId = null;
  }

  function finish() {
    if (!active) return;
    active = false;
    clearTimers();
    setProgress(100);
    if (onProgress) onProgress(100);
    stop();
  }

  return {
    get active() {
      return active;
    },

    start() {
      if (active) return;
      clearTimers();
      active = true;
      elapsed = 0;
      setProgress(0);
      if (onProgress) onProgress(0);

      intervalId = window.setInterval(() => {
        if (!active) return;
        elapsed += INTERVAL;
        const progress = Math.min(100, Math.round((elapsed / DURATION) * 100));
        if (progress === 100) {
          finish();
          return;
        }
        setProgress(progress);
        if (onProgress) onProgress(progress);
      }, INTERVAL);
      timeoutId = window.setTimeout(finish, DURATION);
    },

    cancel() {
      active = false;
      clearTimers();
    },
  };
}
