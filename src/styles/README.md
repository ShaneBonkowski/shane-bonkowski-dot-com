## Styles

The [root layout](../../app/layout.tsx) imports [globals.css](globals.css) once for the whole site. Changes to the base heading, paragraph, or link styles affect every page that uses them. For a change that belongs to a single component, keep its styles with that component.

### Reusing shared styles

- Use `written-content-container` for the shared spacing around written pages. See [About](../../app/main/about/page.tsx) for an example of how to add a page-specific width while keeping that spacing.
- Use the `link` class on Next.js links to pick up the site's light and dark colors. Links underline on hover or press. The shared hover rules check `data-touch-input` so the underline doesn't stick after a tap.
- Reuse the shared focus styles. They make keyboard focus easy to see and give subtler feedback for clicks and taps. [PointerInputProvider](../components/PointerInputProvider.tsx) tracks presses separately from hover so moving the mouse doesn't hide keyboard focus.
- The root layout sets `--app-vh` and `--app-vw` to the visible viewport dimensions before React starts and updates them on resize and rotation. If you change a full-screen layout that uses these values, check it in both phone orientations.

Keep game-specific styles in the corresponding [game directory](../games/README.md). For example, the [template stylesheet](../games/game-template/styles/game.css) scopes its background to a class on `body`. The game adds the class when it starts and cleanup removes it when the player leaves, so the background stays off the rest of the site.
