# Copilot instructions

Follow [AGENTS.md](../AGENTS.md) for scope, punctuation, accessibility, and verification. Read the [style guidelines](../README.md#style-guidelines) and the README closest to the code before editing. Follow the [TypeScript instructions](instructions/typescript.instructions.md) for `.ts` and `.tsx` files.

- For routing and layouts, start with the [App Router guide](../app/README.md). Check the [Next.js documentation](https://nextjs.org/docs) for framework details and keep changes compatible with the static export.
- For UI changes, follow the [component guide](../src/components/README.md) and [shared styles](../src/styles/README.md). Check keyboard, touch, and screen reader behavior where relevant.
- Follow the [HTML rendering guide](../src/utils/README.md#rendering-html-in-the-browser) before inserting dynamic HTML.
- Preserve existing comments unless they are inaccurate or misleading. When explaining a small change, show the relevant snippet or diff.
- After editing, follow the [formatting and linting steps](../README.md#formatting-and-linting).
