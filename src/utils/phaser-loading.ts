import type Phaser from "phaser";

export type PhaserModule = typeof Phaser;

export const loadPhaserModuleThenGame = async (
  loadPhaserGame: (phaser: PhaserModule) => Promise<void>,
): Promise<void> => {
  const { default: phaser } = await import("phaser");
  await loadPhaserGame(phaser);
};

/**
 * GameComponent returns this function's cleanup callback from useLayoutEffect
 * so React can stop the game even if the player leaves while it is loading.
 */
export const startPhaserGame = (
  loadScene: () => Promise<{ MainGameScene: Phaser.Types.Scenes.SceneType }>,
): (() => void) => {
  let cancelled = false;
  let game: Phaser.Game | null = null;

  // The player can leave while either import is in progress. Check after
  // each one so we don't start a game on the page they navigated to.
  loadPhaserModuleThenGame(async (phaser) => {
    if (cancelled) return;

    try {
      const { MainGameScene } = await loadScene();
      if (cancelled) return;

      const gameConfig: Phaser.Types.Core.GameConfig = {
        type: phaser.AUTO,
        width: "100%",
        height: "100%",
        transparent: true,
        scale: {
          mode: phaser.Scale.NONE, // see phaser-canvas.ts resizeCanvasToParent() for manual resizing
          autoCenter: phaser.Scale.NO_CENTER,
        },
        scene: MainGameScene,
        parent: "phaser-game",
      };

      game = new phaser.Game(gameConfig);
      console.log(`Phaser game created successfully.`);
    } catch (error) {
      console.error("Failed to load Game Scene:", error);
    }
  }).catch((error) => {
    console.error("Failed to load Phaser module:", error);
  });

  return () => {
    cancelled = true;
    game = cleanupPhaserGame(game);
  };
};

/**
 * Reset the page even if the player left before Phaser created the game.
 * Return null so the caller drops its reference to the old game.
 */
export const cleanupPhaserGame = (game: Phaser.Game | null): null => {
  if (game) {
    // Phaser queues shutdown for its next frame. Passing true tells Phaser
    // to remove the game's canvas from the page when it shuts down.
    game.destroy(true);
    game = null;
  }

  // GameLoadingScreen normally clears this flag when its fade finishes.
  // If the player leaves mid-fade, the flag stays on <html> and tells the
  // next game's loading screen to close before that game is ready.
  // So, we delete it here to prevent this edge case.
  delete document.documentElement.dataset.loadingScreenClosed;

  // Pages share the same <body>, so remove the game's background before
  // the next page appears. Each game includes "game-background" in its
  // class name, for example "better-boids-game-background".
  document.body.classList.forEach((className) => {
    if (className.includes("game-background")) {
      document.body.classList.remove(className);
    }
  });
  console.log("All game-background classes removed.");

  // Games like Flip Tile also set the color directly on <body>. Removing
  // the background class alone would leave that color on the next page.
  // So, we need to clear the specific inline styles.
  document.body.style.backgroundColor = "";

  return game;
};
