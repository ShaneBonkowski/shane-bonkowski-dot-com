"use client";

import { useLayoutEffect } from "react";

const ZOOM_KEYS = new Set(["+", "=", "-", "_", "0"]);

// Browser zoom changes how much of the game fits on screen. Keep the page
// scale steady while the game handles its own zoom and pointer controls.
const GameZoomLock = () => {
  // Install and remove the listeners before the new page accepts input.
  useLayoutEffect(() => {
    if (typeof window === "undefined") return;

    // Games can use the wheel to zoom the board. Block Ctrl + wheel from
    // also zooming the page, including trackpad pinches sent as wheel events.
    const handleWheel = (event: WheelEvent) => {
      if (event.ctrlKey) event.preventDefault();
    };

    // Safari also reports pinches as gesture events.
    const handleGesture = (event: Event) => {
      event.preventDefault();
    };

    // Block the browser's pinch zoom on touchscreens while still letting
    // players scroll through settings with one finger.
    const handleTouchMove = (event: TouchEvent) => {
      if (event.touches.length > 1) {
        event.preventDefault();
      }
    };

    // Ctrl or Command with +, -, or 0 can zoom in, zoom out, or reset the
    // page scale even when the player isn't using a mouse or touchscreen.
    const handleKeyDown = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && ZOOM_KEYS.has(event.key)) {
        event.preventDefault();
      }
    };

    // Passive listeners cannot cancel the browser's default zoom behavior.
    const options = { passive: false };
    /* eslint-disable no-restricted-syntax -- Listener setup and cleanup run only in the browser after the window check above. */
    window.addEventListener("wheel", handleWheel, options);
    window.addEventListener("keydown", handleKeyDown);
    document.addEventListener("gesturestart", handleGesture, options);
    document.addEventListener("gesturechange", handleGesture, options);
    document.addEventListener("gestureend", handleGesture, options);
    document.addEventListener("touchmove", handleTouchMove, options);

    return () => {
      window.removeEventListener("wheel", handleWheel);
      window.removeEventListener("keydown", handleKeyDown);
      /* eslint-enable no-restricted-syntax */
      document.removeEventListener("gesturestart", handleGesture);
      document.removeEventListener("gesturechange", handleGesture);
      document.removeEventListener("gestureend", handleGesture);
      document.removeEventListener("touchmove", handleTouchMove);
    };
  }, []);

  return null;
};

export default GameZoomLock;
