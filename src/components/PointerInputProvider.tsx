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

      const canHover = event.pointerType !== "touch";
      if (root.hasAttribute("data-touch-input") === !canHover) return;
      root.toggleAttribute("data-touch-input", !canHover);
      setIsHoverable(canHover);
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
