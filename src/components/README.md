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

For a custom press interaction, keep keyboard activation working and check that a single tap can't fire the action twice. See [the virtual keyboard](GameVirtualKeyboard.tsx) for an example of how Backspace repeats while held and still works with a physical keyboard.

### Accessible names and states

Check what someone would hear when they focus a control without seeing the page. In the [footer](Footer.tsx), the text "Privacy Policy" already names the link. Repeating it in `aria-label` overrides the visible text and can leave screen readers using an old name after a rename. The GitHub link has only an icon, so it needs a name such as `aria-label="Shane's GitHub"`.

Use a visible `<label>` for a form field when possible. If a heading already names a control, use `aria-labelledby` to refer to its ID. Keep extra instructions separate with `aria-describedby` so they don't become part of the control's name.

- See [ContentBox](ContentBox.tsx) for an example of making a whole card one link. When readers Tab to the card, they can hear the title and decide whether to read the description.
- See [YesNoBox](YesNoBox.tsx) for an example of giving a prompt a short name with `aria-label` and pointing `aria-describedby` at the full question. If two prompts can appear together, give each a unique `id` so each one refers to the right question.

If related controls need a shared name, see [comic navigation](ComicContentLoader.tsx) for an example of how to label a group.

### Checking an interactive component

1. Use a native control where possible. For example, [Dropdown](Dropdown.tsx) uses a `select` so the browser handles arrow keys, type-ahead, and the touch picker.
2. Press and hold the button, then release it. Check that an ordinary action happens once on release and an instant action happens once on press. For a toggle, a double activation can look like nothing happened.
3. Run `npm run dev` and put the mouse aside. Use Tab and Shift+Tab to reach the control. Check that focus is visible in both themes, activate the control, then check where focus goes. When a dialog closes, the player should be able to continue from the button that opened it.
4. Check that a screen reader can identify the control and its state. A checkbox already reports whether it's checked. For a toggle button, keep the name stable and use `aria-pressed` to report whether it's on. For a changing result list, announce a short summary like the [home page](../../app/page.tsx) does, so each keystroke doesn't trigger a reading of the entire list.

### File Naming Conventions

Use PascalCase for React component file names. For example, save the `AboutMe` component as `AboutMe.tsx`. The filename check in `npm test` rejects `aboutMe.tsx` and `about-me.tsx`.

### Naming components and helpers

Use PascalCase for component functions and camelCase for helpers. JSX treats a lowercase tag such as `<aboutMe />` as an HTML element. Writing `<AboutMe />` tells React to use the component you defined.

For example, `AboutMe` renders a heading, and `formatTitle` prepares the text passed to it.

```tsx
function formatTitle(title: string) {
  return title.trim();
}

export default function AboutMe({ title }: { title: string }) {
  return <h1>{formatTitle(title)}</h1>;
}
```
