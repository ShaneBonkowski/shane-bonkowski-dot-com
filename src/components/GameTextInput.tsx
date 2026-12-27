"use client";

import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import GameVirtualKeyboard from "@/src/components/GameVirtualKeyboard";
import { isMobileDevice } from "@/src/utils/heuristics";

interface GameTextInputProps {
  label: string;
  placeholder: string;
  value: string;
  maxLength: number;
  className: string;
  onChange: (value: string) => void;
  onVirtualKeyboardOpenChange?: (isOpen: boolean) => void;
  keyboardWidth?: React.CSSProperties["width"];
  keyboardHeight?: React.CSSProperties["height"];
}

const GameTextInput: React.FC<GameTextInputProps> = ({
  label,
  placeholder,
  value,
  maxLength,
  className,
  onChange,
  onVirtualKeyboardOpenChange,
  keyboardWidth,
  keyboardHeight,
}) => {
  const [isTouchDevice, setIsTouchDevice] = useState(true);
  const [isKeyboardOpen, setIsKeyboardOpen] = useState(false);
  const keyboardDialogRef = useRef<HTMLDialogElement>(null);
  const keyboardInputRef = useRef<HTMLInputElement>(null);
  const selectionRef = useRef({ start: value.length, end: value.length });
  const valueRef = useRef(value);
  valueRef.current = value;

  useEffect(() => {
    setIsTouchDevice(isMobileDevice());
  }, []);

  useLayoutEffect(() => {
    // In Perlin Noise, the settings dialog blocks taps and keyboard focus
    // outside it. createPortal puts our keyboard outside that dialog, so a
    // plain div would be unusable. Open a second modal above settings before
    // the browser paints. The browser then focuses the text field for us.
    if (isKeyboardOpen) keyboardDialogRef.current?.showModal();
  }, [isKeyboardOpen]);

  useEffect(() => {
    if (!isKeyboardOpen || !keyboardInputRef.current) return;

    keyboardInputRef.current.setSelectionRange(
      selectionRef.current.start,
      selectionRef.current.end,
    );
  }, [isKeyboardOpen, value]);

  const openKeyboard = () => {
    selectionRef.current = { start: value.length, end: value.length };
    setIsKeyboardOpen(true);
    onVirtualKeyboardOpenChange?.(true);
  };

  const closeKeyboard = () => {
    // Give the browser a chance to return focus to the button that opened
    // the keyboard before React removes the dialog from the page.
    keyboardDialogRef.current?.close();
    setIsKeyboardOpen(false);
    onVirtualKeyboardOpenChange?.(false);
  };

  const updateSelection = (input: HTMLInputElement) => {
    selectionRef.current = {
      start: input.selectionStart ?? value.length,
      end: input.selectionEnd ?? value.length,
    };
  };

  const replaceSelection = (insertedText: string) => {
    const { start, end } = selectionRef.current;
    const currentValue = valueRef.current;
    const availableLength = Math.max(
      0,
      maxLength - (currentValue.length - (end - start)),
    );
    const inserted = insertedText.slice(0, availableLength);
    const nextValue = `${currentValue.slice(0, start)}${inserted}${currentValue.slice(
      end,
    )}`;
    const nextCursor = start + inserted.length;

    valueRef.current = nextValue;
    selectionRef.current = { start: nextCursor, end: nextCursor };
    onChange(nextValue);
  };

  const deleteBeforeCursor = () => {
    const { start, end } = selectionRef.current;
    if (start === 0 && end === 0) return;

    const currentValue = valueRef.current;
    const deleteStart = start === end ? Math.max(0, start - 1) : start;
    const nextValue = `${currentValue.slice(0, deleteStart)}${currentValue.slice(
      end,
    )}`;
    valueRef.current = nextValue;
    selectionRef.current = { start: deleteStart, end: deleteStart };
    onChange(nextValue);
  };

  if (!isTouchDevice) {
    return (
      // eslint-disable-next-line no-restricted-syntax -- On mobile, Enter blurs the field to dismiss the phone's keyboard.
      <input
        type="text"
        value={value}
        placeholder={placeholder}
        maxLength={maxLength}
        className={className}
        style={{ fontSize: "16px" }}
        aria-label={label}
        onChange={(event) => onChange(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === "Enter") {
            if (isMobileDevice()) {
              event.preventDefault();
              event.currentTarget.blur();
            }
          }
        }}
      />
    );
  }

  return (
    <>
      <button
        type="button"
        className={`game-text-input-trigger ${className}`}
        aria-haspopup="dialog"
        aria-expanded={isKeyboardOpen}
        aria-label={label}
        onClick={openKeyboard}
      >
        {value || (
          <span className="game-text-input-placeholder">{placeholder}</span>
        )}
      </button>
      {isKeyboardOpen && typeof document !== "undefined"
        ? createPortal(
            // Remove the browser's default dialog spacing, size limits, and
            // backdrop so our existing full-screen keyboard styles still apply.
            // eslint-disable-next-line jsx-a11y/no-noninteractive-element-interactions -- Tapping the background closes the keyboard. Escape and Done do the same.
            <dialog
              ref={keyboardDialogRef}
              className="game-virtual-entry-screen m-0 max-h-none max-w-none border-0 p-0 backdrop:bg-transparent"
              aria-label={label}
              onKeyDown={(event) => {
                // A modal keeps focus inside, but key presses can still reach
                // the game's shortcuts on document. For example, Enter should
                // finish typing without also starting a game.
                event.stopPropagation();
              }}
              onCancel={(event) => {
                // Handle Escape like Done so React also knows the keyboard
                // closed. Keep the same Escape from closing settings too.
                event.preventDefault();
                event.stopPropagation();
                closeKeyboard();
              }}
              onClick={(event) => {
                if (event.target === event.currentTarget) closeKeyboard();
              }}
            >
              {/* eslint-disable-next-line jsx-a11y/no-static-element-interactions -- Only a tap in the empty space around the input dismisses the keyboard. Escape and Done remain available. */}
              <div
                className="game-virtual-entry-field"
                onClick={(event) => {
                  // A tap on the input also reaches this wrapper. Only close
                  // for taps in the empty space so players can move the cursor.
                  if (event.target === event.currentTarget) closeKeyboard();
                }}
              >
                {/* eslint-disable-next-line no-restricted-syntax -- Enter and Done close our keyboard. readOnly and inputMode="none" keep the phone's keyboard hidden. */}
                <input
                  id="game-virtual-entry-input"
                  ref={keyboardInputRef}
                  className="game-virtual-entry-input"
                  type="text"
                  value={value}
                  placeholder={placeholder}
                  maxLength={maxLength}
                  readOnly
                  inputMode="none"
                  aria-label={label}
                  onKeyDown={(event) => {
                    if (event.key === "Enter") {
                      event.preventDefault();
                      event.currentTarget.blur();
                      closeKeyboard();
                    }
                  }}
                  onSelect={(event) => updateSelection(event.currentTarget)}
                  onClick={(event) => updateSelection(event.currentTarget)}
                />
              </div>
              <GameVirtualKeyboard
                width={keyboardWidth}
                height={keyboardHeight}
                onCharacter={replaceSelection}
                onBackspace={deleteBeforeCursor}
                onDone={closeKeyboard}
              />
            </dialog>,
            document.body,
          )
        : null}
    </>
  );
};

export default GameTextInput;
