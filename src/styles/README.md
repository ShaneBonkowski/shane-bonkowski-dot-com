## Styles

The [root layout](../../app/layout.tsx) imports [globals.css](globals.css) once for the whole site. Changes to the base heading, paragraph, or link styles affect every page that uses them. For a change that belongs to a single component, keep its styles with that component.

### Reusing shared styles

- Start with the phone layout, then use Tailwind breakpoints for larger screens. Give neighboring controls enough padding to tap them separately. If several controls need the same set of classes, check for an existing shared style before adding one.
- Use `written-content-container` for the shared spacing around written pages. See [About](../../app/main/about/page.tsx) for an example of how to add a page-specific width while keeping that spacing.
- Use the `link` class on Next.js links to pick up the site's light and dark colors. Links underline on hover or press. The shared hover rules check `data-touch-input` so the underline doesn't stick after a tap.
- Reuse the shared focus styles. They make keyboard focus easy to see and give subtler feedback for clicks and taps. [PointerInputProvider](../components/PointerInputProvider.tsx) tracks presses separately from hover so moving the mouse doesn't hide keyboard focus.
- Use the shared cursor rules in [globals.css](globals.css). Show a hand (`pointer`) for clickable controls, an I-beam (`text`) for text entry, and `not-allowed` for disabled controls. A slider track takes clicks, so it gets the hand. For objects players can move, use `grab` on hover and `grabbing` during the drag, as in [Better Boids](../games/better-boids/scenes/main-game-scene.ts).
- Use the site's `hover:` styles for mouse feedback so taps don't leave a control highlighted.
- The root layout sets `--app-vh` and `--app-vw` to the visible viewport dimensions before React starts and updates them on resize and rotation. If you change a full-screen layout that uses these values, check it in both phone orientations.

Keep game-specific styles in the corresponding [game directory](../games/README.md). For example, the [template stylesheet](../games/game-template/styles/game.css) scopes its background to a class on `body`. The game adds the class when it starts and cleanup removes it when the player leaves, so the background stays off the rest of the site.

### Touch gestures in games

Use [GameMenuSlider](../components/GameMenuSlider.tsx) for ranges in scrollable menus. A browser can change the range value on first contact, before it knows the player is scrolling. The slider waits for a tap or horizontal drag before applying that change.

Use `app-mode` on game controls and overlays where repeated taps or a pinch could zoom the page in the middle of a move. In [globals.css](globals.css), `touch-action: pan-x pan-y` allows horizontal and vertical scrolling while restricting touch zoom. On a scrollable menu, `overscroll-behavior: none` keeps a swipe at the edge from scrolling the page behind it.

Keep normal browser zoom available on reading and artwork pages. See [Header](../components/Header.tsx) for an example of how to apply `app-mode` only on game routes. [GamePageSetup](../components/GamePageSetup.tsx) manages the `game-page-active` class on `<html>` and mounts [GameZoomLock](../components/GameZoomLock.tsx) only on game pages. Removing `app-mode` from one control won't restore pinch zoom across a game.
