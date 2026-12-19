"use client";

import React, { useCallback, useEffect, useState } from "react";
import Fade from "@/src/components/Fade";
import GameLogoImageWithBackgroundProps from "@/src/components/GameLogoImageWithBackground";

interface LoadingScreenProps {
  coverImage: string;
  onFadeOutComplete: () => void;
}

const GameLoadingScreen: React.FC<LoadingScreenProps> = ({
  coverImage,
  onFadeOutComplete,
}) => {
  const [isFadingOut, setIsFadingOut] = useState(false);
  const [loadingDots, setLoadingDots] = useState("");
  const fadeDuration = 1000; // milliseconds

  // Must be stable: Fade restarts its timers whenever this callback changes
  const handleFadeComplete = useCallback(() => {
    // Reset so the next game load starts with a fresh loading screen
    delete document.documentElement.dataset.loadingScreenClosed;
    onFadeOutComplete();
  }, [onFadeOutComplete]);

  useEffect(() => {
    // Animate the dots
    const interval = setInterval(() => {
      setLoadingDots((prev) => {
        const trimmed = prev.trim();
        if (trimmed === "...") return ".  ";
        return (trimmed + ".").padEnd(3, " ");
      });
    }, 250);

    const handleCloseLoadingScreen = () => {
      setIsFadingOut(true);
    };

    document.addEventListener("closeLoadingScreen", handleCloseLoadingScreen);

    // Event may have already fired before this effect ran
    if (document.documentElement.dataset.loadingScreenClosed === "true") {
      handleCloseLoadingScreen();
    }

    return () => {
      clearInterval(interval);
      document.removeEventListener(
        "closeLoadingScreen",
        handleCloseLoadingScreen,
      );
      setIsFadingOut(false);
    };
  }, [onFadeOutComplete, fadeDuration]);

  return (
    <Fade
      isFading={isFadingOut}
      fadeType="out"
      duration={fadeDuration}
      onFadeComplete={handleFadeComplete}
      // z-40 so its most of the way in the front.. but behind e.g. the header at z-50.
      className="app-mode fixed z-40 inset-0 flex items-center justify-center bg-black"
      id="game-loading-screen"
    >
      {/* Game Logo Image */}
      <GameLogoImageWithBackgroundProps coverImage={coverImage} />

      {/* The dots animate while the game loads. Hide just the dots from
          screen readers so each update doesn't announce "Loading" again. */}
      <p
        className="z-20 absolute text-left m-0 bottom-5 right-5 text-primary-text-color"
        style={{ width: "10ch", textAlign: "left" }} // Fixed width for consistent alignment
        role="status"
      >
        Loading<span aria-hidden="true">{loadingDots}</span>
      </p>
    </Fade>
  );
};

export default GameLoadingScreen;
