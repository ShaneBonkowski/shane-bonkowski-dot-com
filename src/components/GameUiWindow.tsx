"use client";

import React, { useLayoutEffect, useRef } from "react";
import CloseButton from "@/src/components/CloseButton";

type GameUiWindowProps = {
  isVisible: boolean;
  ariaLabel?: string;
  overrideBgColor?: string;
  overrideTextColor?: string;
  scrollable?: boolean;
  children: React.ReactNode;
} &
  // Windows are modal by default. Only a modal needs a handler for X and Escape.
  (
    | { isModal?: true; onClose: () => void }
    | { isModal: false; onClose?: never }
  );

const GameUiWindow: React.FC<GameUiWindowProps> = ({
  isVisible,
  isModal,
  onClose,
  ariaLabel,
  overrideBgColor,
  overrideTextColor,
  scrollable = true,
  children,
}) => {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useLayoutEffect(() => {
    // showModal keeps Tab inside the menu and blocks taps on the game behind it.
    // When the menu closes, React first puts the menu button back on screen.
    // Calling close() here lets the browser return focus to that button
    // before the player sees the next frame.
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (isVisible) dialog.showModal();
    else dialog.close();
  }, [isVisible, isModal]);

  const className = `app-mode game-ui-window z-30 ${scrollable ? "overflow-y-auto" : "overflow-hidden"} p-4 fixed h-[var(--app-vh)] w-full
    ${overrideBgColor || "bg-game-menu-bkg-color-light dark:bg-game-menu-bkg-color"}
    ${overrideTextColor || "text-primary-text-color-light dark:text-primary-text-color"}`;

  // Non-modal menus are part of the page. Use a div so players can still
  // interact with elements outside the menu, such as the Home link.
  if (isModal === false) {
    return (
      <div
        className={className}
        hidden={!isVisible}
        role="region"
        aria-label={ariaLabel ?? "Game menu"}
      >
        {children}
      </div>
    );
  }

  // Remove the browser's default dialog margins, size limits, border, and
  // backdrop so the menu still fills the game screen without extra dimming.
  return (
    <dialog
      ref={dialogRef}
      className={`${className} inset-0 m-0 max-w-none max-h-none border-0 backdrop:bg-transparent`}
      aria-label={ariaLabel ?? "Game settings"}
      onCancel={(event) => {
        // Escape normally closes the dialog on its own. Call the same handler
        // as the X button so the game also knows to restore its controls.
        event.preventDefault();
        onClose();
      }}
      onKeyDown={(event) => {
        // Even with focus inside the dialog, key presses can reach the game's
        // shortcuts on document. Stop them here so adjusting a slider with
        // the arrow keys doesn't also control the game behind the menu.
        event.stopPropagation();
      }}
    >
      {/* The browser focuses the first control when the dialog opens.
          Put Close first so players can press Enter to leave immediately.
          Its absolute positioning keeps the X in the same top corner. */}
      <CloseButton onClose={onClose} />
      {children}
    </dialog>
  );
};

export default GameUiWindow;
