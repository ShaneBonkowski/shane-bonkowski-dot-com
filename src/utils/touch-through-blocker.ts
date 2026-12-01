let touchThroughBlocker: HTMLDivElement | null = null;
let forceCleanup: (() => void) | null = null;

// Absolute upper bound on how long the blocker can exist, no matter what
// pointer events arrive.
const MAX_BLOCKER_MS = 1500;

/**
 * Installs a transparent fullscreen overlay that intercepts pointer events
 * to prevent accidental touch-through after UI transitions (e.g. closing modals).
 *
 * Automatically removes itself on the next pointerup or after some delay
 * (whichever comes first).
 */
export function installTouchThroughBlocker(): void {
  if (typeof window === "undefined") {
    return;
  }

  if (touchThroughBlocker) {
    // Still active and attached, so it is already protecting against touch-through.
    // Otherwise it is stale (e.g. removed externally), so clear it and start fresh.
    if (touchThroughBlocker.isConnected) {
      return;
    }
    forceCleanup?.();
    touchThroughBlocker = null;
  }

  // Create the "blocker" element
  touchThroughBlocker = document.createElement("div");

  Object.assign(touchThroughBlocker.style, {
    position: "fixed",
    inset: "0",
    zIndex: "2147483647", // Max z-index to be on top of everything
    background: "transparent",
    pointerEvents: "auto",
    touchAction: "none", // Prevent gesture recognition just in case
  });

  // Set up cleanup logic to remove the "blocker"
  let cleanupTimeout: NodeJS.Timeout | null = null;
  let cleanedUp = false;
  const blockerElement = touchThroughBlocker;
  const startTime = Date.now();

  document.body.appendChild(blockerElement);

  const cleanup = () => {
    if (cleanedUp) {
      return;
    }

    cleanedUp = true;

    if (cleanupTimeout) {
      clearTimeout(cleanupTimeout);
    }
    clearTimeout(hardTimeout);

    /* eslint-disable no-restricted-syntax */
    window.removeEventListener("pointerup", handlePointerUp);
    window.removeEventListener("pointercancel", handlePointerUp);
    window.removeEventListener("pagehide", cleanup);
    window.removeEventListener("pageshow", cleanup);
    document.removeEventListener("visibilitychange", cleanup);
    /* eslint-enable no-restricted-syntax */

    blockerElement.remove();

    // Only reset shared state if it still belongs to this blocker
    if (touchThroughBlocker === blockerElement) {
      touchThroughBlocker = null;
      forceCleanup = null;
    }
  };

  forceCleanup = cleanup;

  // Hard cap that pointer events cannot postpone
  const hardTimeout = setTimeout(cleanup, MAX_BLOCKER_MS);

  const setCleanupDelay = (ms: number) => {
    // Cleaup after a delay
    if (cleanupTimeout) clearTimeout(cleanupTimeout);
    const remaining = Math.max(0, MAX_BLOCKER_MS - (Date.now() - startTime));
    cleanupTimeout = setTimeout(cleanup, Math.min(ms, remaining));
  };

  // Long-running cleanup which serves as backup to ensure cleanup even if the
  // following pointerup event(s) never fire
  setCleanupDelay(1000);

  const handlePointerUp = (e: PointerEvent) => {
    e.stopPropagation();
    e.preventDefault();

    // Cleanup after a short delay to ensure that there is no touch-through.
    // This overrides the fallback timeout if a pointerup occurs first.
    setCleanupDelay(150);
  };

  /* eslint-disable no-restricted-syntax */
  window.addEventListener("pointerup", handlePointerUp);
  window.addEventListener("pointercancel", handlePointerUp);
  // Timers can be suspended when iOS backgrounds the page, which would leave
  // the blocker covering the screen on return.
  window.addEventListener("pagehide", cleanup);
  window.addEventListener("pageshow", cleanup);
  document.addEventListener("visibilitychange", cleanup);
  /* eslint-enable no-restricted-syntax */
}
