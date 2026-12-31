"use client";

import { useRef } from "react";

type GameMenuSliderProps = Omit<
  React.InputHTMLAttributes<HTMLInputElement>,
  "type" | "value" | "onChange"
> & {
  value: number;
  onValueChange: (value: number) => void;
};

// Ignore small finger movements while the browser decides whether to scroll.
const dragThresholdPx = 8;

/** A native range input for menus where a vertical swipe can start on the track. */
export default function GameMenuSlider({
  value,
  onValueChange,
  ...props
}: GameMenuSliderProps) {
  // Some browsers change the value as soon as a finger touches the track.
  // Wait for a tap or horizontal drag before applying it to the game.
  const touch = useRef<{ x: number; y: number; value?: number } | null>(null);

  const confirmTouch = (input: HTMLInputElement) => {
    const pending = touch.current;
    if (!pending) return;
    touch.current = null;
    input.focus({ preventScroll: true });
    if (pending.value !== undefined) onValueChange(pending.value);
  };

  return (
    <input
      {...props}
      type="range"
      value={value}
      className="game-interactive-control w-full"
      onPointerDown={(event) => {
        if (event.pointerType === "touch" && event.isPrimary) {
          touch.current = { x: event.clientX, y: event.clientY };
        }
      }}
      onPointerMove={(event) => {
        if (!touch.current || !event.isPrimary) return;
        const dx = Math.abs(event.clientX - touch.current.x);
        const dy = Math.abs(event.clientY - touch.current.y);
        if (dx >= dragThresholdPx && dx > dy) confirmTouch(event.currentTarget);
      }}
      onPointerUp={(event) => {
        if (event.isPrimary) confirmTouch(event.currentTarget);
      }}
      onPointerCancel={() => {
        // When the browser takes over scrolling, discard the initial touch.
        touch.current = null;
      }}
      onChange={(event) => {
        const next = event.currentTarget.valueAsNumber;
        if (touch.current) touch.current.value = next;
        else onValueChange(next);
      }}
    />
  );
}
