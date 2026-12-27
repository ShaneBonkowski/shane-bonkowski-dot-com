"use client";

import React, { useEffect, useRef, useState } from "react";
import type { CSSProperties } from "react";
import { FaArrowUp, FaBackspace } from "react-icons/fa";

interface GameVirtualKeyboardProps {
  onCharacter: (character: string) => void;
  onBackspace: () => void;
  onDone: () => void;
  width?: CSSProperties["width"];
  height?: CSSProperties["height"];
}

const letterRows = ["qwertyuiop", "asdfghjkl", "zxcvbnm"];
const symbolRows = ["1234567890", "@#$%&*-+/", "=()!?;:"];

// Each key defines its action once. VirtualKey decides when to run it so
// tapping a key and pressing Enter on that key always do the same thing.
type VirtualKeyProps = Omit<
  React.ButtonHTMLAttributes<HTMLButtonElement>,
  "onClick" | "onPointerDown"
> & { onClick: () => void };

function VirtualKey({ onClick, ...props }: VirtualKeyProps) {
  return (
    <button
      {...props}
      type="button"
      // eslint-disable-next-line no-restricted-syntax -- Respond as soon as the player touches a key so fast typing doesn't have to wait for release.
      onPointerDown={(event) => {
        // Accept a tap or primary click. Ignore right and middle clicks.
        if (event.button !== 0) return;
        // Keep focus in the text field so the cursor stays where the player
        // wants to type, even when they tap a key on the virtual keyboard.
        event.preventDefault();
        onClick();
      }}
      onClick={(event) => {
        // A tap already ran the action on press. Ignore the click on release
        // so one tap on "a" doesn't type "aa". A click count of zero lets
        // Enter, Space, and assistive technology activate the key directly.
        if (event.detail === 0) onClick();
      }}
    />
  );
}

const GameVirtualKeyboard: React.FC<GameVirtualKeyboardProps> = ({
  onCharacter,
  onBackspace,
  onDone,
  width = "100%",
  height,
}) => {
  const [isShifted, setIsShifted] = useState(false);
  const [isCapsLocked, setIsCapsLocked] = useState(false);
  const [isShowingSymbols, setIsShowingSymbols] = useState(false);
  const keyboardRef = useRef<HTMLDivElement>(null);
  const lastShiftTapRef = useRef(0);
  const onBackspaceRef = useRef(onBackspace);
  const backspaceDelayRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const backspaceIntervalRef = useRef<ReturnType<typeof setInterval> | null>(
    null,
  );
  const rows = isShowingSymbols ? symbolRows : letterRows;

  onBackspaceRef.current = onBackspace;

  const stopBackspaceRepeat = () => {
    if (backspaceDelayRef.current !== null) {
      clearTimeout(backspaceDelayRef.current);
      backspaceDelayRef.current = null;
    }
    if (backspaceIntervalRef.current !== null) {
      clearInterval(backspaceIntervalRef.current);
      backspaceIntervalRef.current = null;
    }
  };

  useEffect(
    () => () => {
      if (backspaceDelayRef.current !== null) {
        clearTimeout(backspaceDelayRef.current);
      }
      if (backspaceIntervalRef.current !== null) {
        clearInterval(backspaceIntervalRef.current);
      }
    },
    [],
  );

  useEffect(() => {
    const keyboard = keyboardRef.current;
    if (!keyboard) return;

    const preventTouchSelection = (event: TouchEvent) => {
      event.preventDefault();
    };

    keyboard.addEventListener("touchstart", preventTouchSelection, {
      passive: false,
    });

    return () => {
      keyboard.removeEventListener("touchstart", preventTouchSelection);
    };
  }, []);

  const startBackspaceRepeat = (
    event: React.PointerEvent<HTMLButtonElement>,
  ) => {
    if (event.button !== 0) return;

    event.preventDefault();
    stopBackspaceRepeat();
    // Send the release back to Backspace even if the finger slides off it.
    // Otherwise the keyboard could keep deleting after the player lets go.
    event.currentTarget.setPointerCapture(event.pointerId);
    // A quick tap deletes once. Give the player 400 ms to lift their finger
    // before a held press starts deleting another character every 80 ms.
    onBackspaceRef.current();
    backspaceDelayRef.current = setTimeout(() => {
      backspaceIntervalRef.current = setInterval(
        () => onBackspaceRef.current(),
        80,
      );
    }, 400);
  };

  const toggleShift = () => {
    if (isCapsLocked) {
      setIsCapsLocked(false);
      setIsShifted(false);
      lastShiftTapRef.current = 0;
      return;
    }

    const now = Date.now();
    if (lastShiftTapRef.current && now - lastShiftTapRef.current <= 350) {
      setIsCapsLocked(true);
      setIsShifted(true);
      lastShiftTapRef.current = 0;
      return;
    }

    lastShiftTapRef.current = now;
    setIsShifted((shifted) => !shifted);
  };

  const pressCharacter = (character: string) => {
    const shouldCapitalize = !isShowingSymbols && (isShifted || isCapsLocked);
    const output = shouldCapitalize ? character.toUpperCase() : character;
    onCharacter(output);
    lastShiftTapRef.current = 0;
    if (isShifted && !isCapsLocked) setIsShifted(false);
  };

  const renderCharacters = (characters: string, rowIndex: number) =>
    Array.from(characters).map((character, characterIndex) => (
      <VirtualKey
        key={`${rowIndex}-${characterIndex}`}
        className="game-virtual-key"
        onClick={() => pressCharacter(character)}
      >
        {!isShowingSymbols && (isShifted || isCapsLocked)
          ? character.toUpperCase()
          : character}
      </VirtualKey>
    ));

  return (
    <div
      ref={keyboardRef}
      className="game-virtual-keyboard bg-button-color-light dark:bg-button-color"
      style={{ width, ...(height ? { height } : {}) }}
      role="group"
      aria-label="Virtual keyboard"
      onContextMenu={(event) => event.preventDefault()}
    >
      {rows.map((characters, rowIndex) => (
        <div
          key={`row-${rowIndex}`}
          className={`game-virtual-keyboard-row ${
            rowIndex === 1 ? "game-virtual-keyboard-row-inset" : ""
          }`}
        >
          {rowIndex === 2 && !isShowingSymbols && (
            <VirtualKey
              className="game-virtual-key game-virtual-key-modifier"
              aria-label={isCapsLocked ? "Caps lock" : "Shift"}
              aria-pressed={isShifted || isCapsLocked}
              title={isCapsLocked ? "Caps lock" : "Shift"}
              onClick={toggleShift}
            >
              <FaArrowUp className="game-virtual-key-icon" aria-hidden="true" />
            </VirtualKey>
          )}
          {renderCharacters(characters, rowIndex)}
          {rowIndex === 2 && (
            <button
              type="button"
              className="game-virtual-key game-virtual-key-modifier"
              aria-label="Backspace"
              title="Backspace"
              // eslint-disable-next-line no-restricted-syntax -- Backspace needs its own press and release handlers because it repeats while held.
              onPointerDown={startBackspaceRepeat}
              onPointerUp={stopBackspaceRepeat}
              onPointerCancel={stopBackspaceRepeat}
              onLostPointerCapture={stopBackspaceRepeat}
              onBlur={stopBackspaceRepeat}
              onClick={(event) => {
                // As with VirtualKey, allow keyboard and assistive clicks
                // without deleting one extra character on pointer release.
                if (event.detail === 0) onBackspaceRef.current();
              }}
            >
              <FaBackspace
                className="game-virtual-key-icon"
                aria-hidden="true"
              />
            </button>
          )}
        </div>
      ))}

      <div className="game-virtual-keyboard-row">
        <VirtualKey
          className="game-virtual-key game-virtual-key-modifier"
          onClick={() => {
            setIsShowingSymbols((showingSymbols) => !showingSymbols);
            setIsShifted(false);
            lastShiftTapRef.current = 0;
          }}
        >
          {isShowingSymbols ? "ABC" : "?123"}
        </VirtualKey>
        <VirtualKey
          className="game-virtual-key game-virtual-key-modifier"
          onClick={() => pressCharacter(",")}
        >
          ,
        </VirtualKey>
        <VirtualKey
          className="game-virtual-key game-virtual-key-space"
          onClick={() => onCharacter(" ")}
        >
          space
        </VirtualKey>
        <VirtualKey
          className="game-virtual-key game-virtual-key-modifier"
          onClick={() => pressCharacter(".")}
        >
          .
        </VirtualKey>
        <VirtualKey
          className="game-virtual-key game-virtual-key-done"
          onClick={onDone}
        >
          Done
        </VirtualKey>
      </div>
    </div>
  );
};

export default GameVirtualKeyboard;
