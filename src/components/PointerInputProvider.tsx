"use client";

import { createContext, useContext, useEffect, useState } from "react";

const PointerHoverContext = createContext(false);

export function usePointerHover() {
  return useContext(PointerHoverContext);
}

export default function PointerInputProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [isHoverable, setIsHoverable] = useState(false);

  useEffect(() => {
    const root = document.documentElement;

    const handlePointer = (event: PointerEvent) => {
      if (
        event.pointerType !== "touch" &&
        event.pointerType !== "mouse" &&
        event.pointerType !== "pen"
      )
        return;
      // Tapping Settings moves focus to Close. Remember the tap so Close
      // doesn't show the blue keyboard ring. Only a press should hide the
      // ring, since someone using Tab might also move the mouse.
      if (event.type === "pointerdown") {
        root.setAttribute("data-pointer-focus", "");
      }

      // Components like Header use isHoverable to add hover styles.
      // It starts false, so the first mouse move must set it to true
      // even though <html> already has no data-touch-input attribute.
      const canHover = event.pointerType !== "touch";
      setIsHoverable(canHover);

      // CSS checks this attribute to keep hover styles from sticking
      // after a tap. Remove it when the user switches to a mouse or pen.
      root.toggleAttribute("data-touch-input", !canHover);
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      // Keep the gray outline while someone types after tapping Search.
      // Tab and Escape can move focus, so bring back the keyboard ring for
      // those keys. Outside text fields, even Space can open a dialog.
      if (
        event.key !== "Tab" &&
        event.key !== "Escape" &&
        document.activeElement?.matches('input[type="text"], textarea')
      ) {
        return;
      }
      root.removeAttribute("data-pointer-focus");
    };

    // Passing true lets us see input before controls handle it. This keeps
    // the keyboard focus ring off when a tap opens a menu and brings it
    // back when the player presses Tab, even if the dialog stops that key
    // from reaching the game.
    document.addEventListener("pointerdown", handlePointer, true);
    document.addEventListener("pointermove", handlePointer, true);
    document.addEventListener("keydown", handleKeyDown, true);
    return () => {
      document.removeEventListener("pointerdown", handlePointer, true);
      document.removeEventListener("pointermove", handlePointer, true);
      document.removeEventListener("keydown", handleKeyDown, true);
      root.removeAttribute("data-pointer-focus");
    };
  }, []);

  return (
    <PointerHoverContext.Provider value={isHoverable}>
      {children}
    </PointerHoverContext.Provider>
  );
}
