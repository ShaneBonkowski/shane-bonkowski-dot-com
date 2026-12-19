## React Components

Keep shared React components here. For example, [Header](Header.tsx) is rendered once by the [root layout](../../app/layout.tsx), so editing it changes the header on every page. When updating a shared component, check where it is used before changing its props or default behavior.

Components used only by one game belong in that game's `components` directory. For shared game loading, instructions, and lifecycle conventions, see [the games README](../games/README.md).

### Choosing when a button fires

Use `onClick` for ordinary actions, including settings, presets, toggles, and confirmations. A native button handles taps, mouse clicks, Enter, and Space. Waiting for release also lets someone cancel a mouse press by dragging away.

For a [GameIconButton](GameIconButton.tsx), pass one `onClick` callback. Add `instant` only if waiting for release would change the interaction. For example, a player can take their time choosing a preset, but the slider in Cowpoke keeps moving until the player makes a selection.

```tsx
<GameIconButton onClick={handleNext} icon={<FaChevronRight />} ariaLabel="Next preset" />
<GameIconButton instant onClick={selectRock} icon={<GiRock />} ariaLabel="Select Rock" />
```

Use a regular click to open or close a menu. If a dialog appears on press, the browser can send the rest of that same tap to a control inside the dialog. Waiting for the click keeps the original button in place until the tap finishes.

ESLint warns about `onPointerDown` directly on a native `<button>`, even alongside `onClick`. Calling the same action in both handlers can fire it twice. If you need a custom press interaction, explain why in an `eslint-disable-next-line no-restricted-syntax` comment above the handler. See [the virtual keyboard](GameVirtualKeyboard.tsx) for an example of how Backspace repeats while held and still works with a physical keyboard.

### Checking an interactive component

1. Use a native control where possible. For example, [Dropdown](Dropdown.tsx) uses a `select` so the browser handles arrow keys, type-ahead, and the touch picker. Put the label on the control itself so it is announced when the control receives focus.
2. Press and hold the button, then release it. Check that an ordinary action happens once on release and an instant action happens once on press. For a toggle, a double activation can look like nothing happened.
3. Run `npm run dev` and put the mouse aside. Use Tab and Shift+Tab to reach the control. Check that focus is visible in both themes, activate the control, then check where focus goes. When a dialog closes, the player should be able to continue from the button that opened it.
4. Check what a screen reader can identify. For example, a toggle should have a stable name and expose `aria-pressed`. For a changing result list, announce a short summary like the [home page](../../app/page.tsx) does, so each keystroke doesn't trigger a reading of the entire list.

### File Naming Conventions

Use PascalCase for React component file names. For example, save the `AboutMe` component as `AboutMe.tsx`. The filename check in `npm test` rejects `aboutMe.tsx` and `about-me.tsx`.

### Main React Component Function Naming Conventions

Use PascalCase for React component function names. JSX treats a lowercase tag such as `<aboutMe />` as an HTML element. Writing `<AboutMe />` tells React to use the component you defined.

Example:

```tsx
export default function AboutMe() {
  return <h1>About Me</h1>;
}
```

Incorrect:

```tsx
export default function aboutMe() {
  return <h1>About Me</h1>;
}
```

### Helper Functions Inside Components

Use camelCase for non-component functions inside React components. This makes it easy to distinguish helpers you call directly, such as `fetchUserData()`, from components you render in JSX.

Example:

```tsx
function formatTitle(title: string) {
  return title.trim();
}
```
