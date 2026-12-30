"use client";

import { useLayoutEffect } from "react";
import GameZoomLock from "@/src/components/GameZoomLock";
import useIsGamesPath from "@/src/hooks/useIsGamesPath";

const GamePageSetup = () => {
  const isGamesPath = useIsGamesPath();

  // The viewport script sets this class on the first visit. Update it before
  // the browser paints each new page so its height and touch rules match.
  useLayoutEffect(() => {
    document.documentElement.classList.toggle("game-page-active", isGamesPath);
  }, [isGamesPath]);

  // Leaving a game unmounts the lock and restores normal browser zoom.
  return isGamesPath ? <GameZoomLock /> : null;
};

export default GamePageSetup;
