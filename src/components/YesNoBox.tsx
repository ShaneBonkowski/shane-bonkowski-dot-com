"use client";

import React, { useLayoutEffect, useRef } from "react";
import { usePointerHover } from "@/src/components/PointerInputProvider";

interface YesNoBoxProps {
  yesButtonText: string;
  noButtonText: string;
  onYes: () => void;
  /** In a modal, Escape has the same effect as choosing No. */
  onNo: () => void;
  /** Short name for screen readers, such as "Reset lifetime stats". */
  label: string;
  /** Give each prompt a unique id if more than one can appear on the page. */
  id?: string;
  bottomRight?: boolean;
  /** Set isModal to require an answer before visitors can use the rest of the page. */
  isModal?: boolean;
  /** The visible question, also read as the prompt's description. */
  children: React.ReactNode;
}

const YesNoBox: React.FC<YesNoBoxProps> = ({
  yesButtonText,
  noButtonText,
  onYes,
  onNo,
  label,
  id = "yes-no-box",
  bottomRight = false,
  isModal = false,
  children,
}) => {
  const isHoverable = usePointerHover();

  const dialogRef = useRef<HTMLDialogElement>(null);
  const cancelRef = useRef<HTMLButtonElement>(null);

  useLayoutEffect(() => {
    // Only the modal renders a dialog. A banner should leave focus where it is.
    const dialog = dialogRef.current;
    if (!dialog) return;

    // Yes comes first in the button row. Focus No before the browser paints
    // the dialog so an extra press of Enter can't confirm a reset.
    dialog.showModal();
    cancelRef.current?.focus();
    // Close before React removes the dialog so the browser can return focus
    // to the control that opened it.
    return () => dialog.close();
  }, [isModal]);

  const buttonClass = `bg-button-color-light dark:bg-button-color text-body px-6 py-2 rounded ${
    isHoverable
      ? "hover:bg-secondary-hover-color-light dark:hover:bg-secondary-hover-color"
      : ""
  } active:bg-secondary-hover-color-light dark:active:bg-secondary-hover-color`;
  const panelClass = `bottom-0 z-40 bg-info-banner-bkg-color-light dark:bg-info-banner-bkg-color text-body text-primary-text-color-light dark:text-primary-text-color p-common-p sm:p-common-p-sm ${
    bottomRight ? "right-0 w-full sm:w-auto" : "left-0 right-0 w-full"
  }`;

  // Both layouts use the same question and buttons. Use onClick so Enter
  // and Space work and a tap finishes before the prompt disappears.
  // Otherwise the same tap could activate a control underneath the prompt.
  const content = (
    <div className="flex flex-col gap-x-4 sm:flex-row justify-between items-center">
      <div id={`${id}-message`}>{children}</div>
      <div className="flex justify-center sm:justify-end space-x-2">
        <button type="button" onClick={onYes} className={buttonClass}>
          {yesButtonText}
        </button>
        <button
          ref={cancelRef}
          type="button"
          onClick={onNo}
          className={buttonClass}
        >
          {noButtonText}
        </button>
      </div>
    </div>
  );

  if (isModal) {
    // The modal keeps Tab inside the prompt, but key presses can still reach
    // game shortcuts. Stop them here so Enter only activates the focused button.
    // On short screens, scroll the prompt to reach both choices.
    return (
      <dialog
        id={id}
        ref={dialogRef}
        className={`${panelClass} fixed top-auto m-0 max-w-none max-h-[80dvh] overflow-y-auto border-0 touch-pan-y backdrop:bg-transparent`}
        aria-label={label}
        aria-describedby={`${id}-message`}
        onKeyDown={(event) => event.stopPropagation()}
        onCancel={onNo}
      >
        {content}
      </dialog>
    );
  }

  // A banner leaves the rest of the page available. Naming the aside lets
  // screen reader users find the prompt again when they're ready to answer.
  return (
    <aside
      id={id}
      className={`${panelClass} site-banner`}
      aria-label={label}
      aria-describedby={`${id}-message`}
    >
      {content}
    </aside>
  );
};

export default YesNoBox;
