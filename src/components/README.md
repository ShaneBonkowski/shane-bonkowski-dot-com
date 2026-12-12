## React Components

Keep shared React components here. For example, [Header](Header.tsx) is rendered once by the [root layout](../../app/layout.tsx), so editing it changes the header on every page. When updating a shared component, check where it is used before changing its props or default behavior.

Components used only by one game belong in that game's `components` directory. For shared game loading, instructions, and lifecycle conventions, see [the games README](../games/README.md).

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
