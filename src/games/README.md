## Games Source Code

### Game Template

1. Copy [game-template](game-template/) to `src/games/<game-name>/`. Search the copy for `FIXME` and `game-template`. The imports start with `@/src/games/`, so copying the directory leaves them pointing at the original scene, components, styles, and data store. Update each path to use your game's directory.
2. Copy `app/games/game-template/` to `app/games/<game-name>/`. Use the same directory name in both places so the page and game source stay paired.
3. In the new `page.tsx`, import `GameComponent` from `@/src/games/<game-name>/components/GameComponent` and return `<GameComponent />`. See [the template page](../../app/games/game-template/page.tsx) for an example of how to render the game and set its metadata.
4. Update the metadata path to `/games/<game-name>/`. Follow the [game page guide](../../app/games/README.md) to prepare the cover and add the home page card.

### Adapting the game

Keep each game's scenes, components, styles, and data together in `src/games/<game-name>/`. This lets you change one game without changing another game's controls or appearance. Put reusable website components and utilities in `src/components` and `src/utils`.

Pass `onClick` to `GameIconButton`. See [Choosing when a button fires](../components/README.md#choosing-when-a-button-fires) for examples of when to add `instant` and why the template's settings button waits for release.

For touch controls and scrollable menus, see [Touch gestures in games](../styles/README.md#touch-gestures-in-games) for when to use `app-mode` and how it affects zoom and scrolling.

1. In your copy of [GameComponent](game-template/components/GameComponent.tsx), replace the instructions in `GameInfoContainer` and the `coverImage` on `GameLoadingScreen`. Adapt the optional overlay and settings to your game. Keep the element with `id="phaser-game"` because Phaser attaches its canvas there.
2. In [the game stylesheet](game-template/styles/game.css), replace the template background image and give the body class a unique name such as `flip-tile-game-background`. Add that same class in `GameComponent`. Keep `game-background` in the name so cleanup can find and remove it when the player leaves.
3. In [the main scene](game-template/scenes/main-game-scene.ts), keep the named export `MainGameScene`. The [Phaser loader](../utils/phaser-loading.ts) looks up that exact name in the imported module. Replace the sample ball setup in `create()` with your game's initial state.
4. Once the scene is ready, call `dispatchCloseLoadingScreenEvent` and `dispatchGameStartedEvent` with your game's name. The [close helper](../events/game-events.ts) records the request before sending the event. That lets [GameLoadingScreen](../components/GameLoadingScreen.tsx) fade out even if the scene finished loading before React attached the listener.

### Starting and stopping Phaser

Keep the `typeof window === "undefined"` guard at the start of game constructors, after `super(...)` in subclasses. Even if setup is simple today, this keeps future browser-only work out of server rendering and static builds. Field initializers run before the guard, so keep them safe to run on the server. See [Flip Tile](flip-tile/tile.ts) for an example of how to set coordinates after the guard without allocating a second vector.

Use `useLayoutEffect` in `GameComponent` so React removes the previous game background and applies the new one before the browser paints the page. Keep the scene import inside this effect. Phaser needs browser APIs that are unavailable when Next.js generates the static page. For example, a game in `src/games/my-game/` would return this from its effect after setting the background.

```tsx
return startPhaserGame(
  () => import("@/src/games/my-game/scenes/main-game-scene"),
);
```

The `return` gives React a cleanup function to run when the player leaves. It removes the game's background classes and clears the body's inline background color before the next page appears. If the game is still importing, cleanup cancels startup. If Phaser has already created the game, cleanup asks Phaser to destroy it on its next frame, even during `preload()`.

Register event listeners and store subscriptions in `create()` or `subscribeToEvents()`. The [base scene](../utils/game-scene-2d.ts) registers `shutdown()` when you call `super.create()`. If the player leaves during `preload()`, Phaser can destroy the game before that call happens. Any listeners you added to `window` or `document` earlier could then keep responding to input on other pages.

### Sharing data with React

For an example of how to keep a score display in sync, follow a ball being added in [the template scene](game-template/scenes/main-game-scene.ts). The scene calls `this.score = gameDataStore.setScore(this.balls.length)`. The [data store](game-template/game-data-store.ts) saves the score and notifies subscribers. [UseGameData](game-template/components/UseGameData.tsx) lets the React overlay read the new value.

The template uses `shutdown()` to unsubscribe from the store and `unsubscribeFromEvents()` to remove the pointer handler. Without this cleanup, a player returning to the game could trigger the same action more than once.

### Automated checks

`npm test` checks the matching game directories and the entry points' shared component and lifecycle structure. These checks don't run Phaser, so verify startup and cleanup in the browser.

### Running the game locally

From the repository root, start the development server.

```sh
npm run dev
```

Open [the template game](http://localhost:3000/games/game-template/) or replace `game-template` in the URL with your game's directory name. Check that the loading screen closes and the game responds to input. Navigate away and back to check that the previous game and its event handlers have been cleaned up.

Try the game menus with a mouse, touch, and a keyboard. Check that using a menu doesn't also trigger actions in the game behind it. See the [component guide](../components/README.md#checking-an-interactive-component) for how to check keyboard focus and screen reader support.
