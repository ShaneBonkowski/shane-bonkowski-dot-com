# Shane's Games (aka shane-bonkowski-dot-com)

This repository contains the source code for [shanebonkowski.com](https://shanebonkowski.com/), along with Shane's writing, art, games, and more.

Bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Tech Stack

This project uses the following technologies:

- [Next.js](https://nextjs.org/): A React framework for building static and server-rendered applications.
- [Tailwind CSS](https://tailwindcss.com/): A utility-first CSS framework.

## Publishing content

Start with the guide that is designed for the particular piece of content you're adding. Each one walks through the files to copy, the images to prepare, and how to check the result locally.

- [Stories](app/writing/README.md) covers converting a Word document into a story and preserving the reader's place.
- [Artwork](app/art/README.md) explains how to show the full-size image with or without a caption and prepare a separate cover.
- [Comics](app/comics/README.md) explains when to create a series page and when to add a single entry to an existing series.
- [Games](app/games/README.md) covers the page and cover. The [game source guide](src/games/README.md) walks through adapting the playable template.

For a new page, there are two places to update. The folder in `app/` gives the page its URL. The [content box](src/data/README.md) is the card that lets readers find it on the home page, in search, and through the RSS feed. An existing comic series reuses its page and card for every installment.

## Development

Use Node.js 22 to match the deployment workflow. Install dependencies from the repository root.

```bash
npm install
```

Start the development server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to see the dev web page.

Run ESLint to catch issues in individual files, such as importing Phaser where it would run during the static build. The [ESLint configuration](eslint.config.mjs) explains the project-specific rules.

```bash
npm run lint
```

Run the architecture tests to check how files fit together. For example, a copied page might still point to the original page in its sharing metadata even though both pages load in the browser.

```bash
npm test
```

The architecture tests use the TypeScript parser to inspect source files without rendering the site. Put new tests in `tests/` and name them `*.test.mjs` so Node discovers them automatically. Use `npm test` without a directory argument because Node 22 on Windows can treat a directory as a single test file.

To check the complete static export locally, run the same build command as the deployment workflow.

```bash
npm run build
```

This runs lint and tests, builds the static site in `out/`, then generates the [RSS feed and sitemap](documentation/newsletter-documentation/README.md#how-it-works). Lint errors and test failures stop the build. Lint warnings allow it to continue. A local build leaves the output on your machine.

The default sans-serif stack prefers Inter when it is installed, falling back to the system sans-serif font.

## Deployment

Each push to `main` starts a GitHub Actions workflow that builds the site and publishes it to [Google Firebase](https://firebase.google.com/). See the [workflows README](.github/workflows/README.md) for which files reach Firebase and how to investigate a failed deployment.

## Style Guidelines

### Formatting and linting

Use the project's version of Prettier so your editor settings don't introduce unrelated changes. [`.prettierrc`](.prettierrc) sets CRLF line endings. The project uses Prettier's defaults for everything else, including two-space indentation, semicolons, and a preference for double quotes in JavaScript and TypeScript.

You can use the `Prettier - Code Formatter` editor extension as you work. After editing, run Prettier from the repository root on the supported files you changed, including Markdown. For example, if you edited the home page and its styles, format both files with the following command.

```bash
npm run format -- app/page.tsx src/styles/globals.css
```

Then run ESLint on the JavaScript and TypeScript files you changed, including tests. In this example, run `npx eslint app/page.tsx`. Use explicit paths for a focused check because `npm run lint` scans all of `app/`, `src/`, and `tests/`. The build runs ESLint but doesn't check Prettier formatting.

### Readability

Follow the naming and layout conventions in the README closest to the code you're editing. Start with [app pages](app/README.md) or the [source directory guide](src/README.md) to find the relevant instructions. If you deliberately change a convention, update the relevant README and the ESLint rule or architecture test that enforces it.

Choose names that explain what a value represents, such as `isLoading` or `fetchStatus`. Use the same terms for the same concepts across related projects. Prefer short functions and early returns when they make the main behavior easier to follow.

Group constants and types after imports when initialization order allows it. Keep local variables near their use and related methods together. Use blank lines to separate logical steps. Extract a helper when it makes the flow clearer or removes duplication. Leave unrelated code in place when making a focused change.

Use numbered comments to guide readers through distinct steps in a long function. Keep the numbers and explanations current. Explain why a workaround, safeguard, or particular order matters and what could break if it changes. Skip comments that just repeat the code. Preserve useful comments, documentation, `TODO`s, and `FIXME`s until the issue is resolved or the explanation needs updating.

### Documenting shared code

Treat a function, component, or class that other code relies on as an API, even if it's internal. Before changing its behavior or signature, check callers and any classes that extend it. Fill in missing or outdated documentation on the definitions you change. Explain what callers need to provide, what they get back, and any side effects they need to handle.

For hooks and lifecycle methods, explain who calls them, when they run, and who owns cleanup. For example, the [game startup guide](src/games/README.md#starting-and-stopping-phaser) explains why a React effect returns the cleanup function from `startPhaserGame`. If a method is designed to be overridden, describe what the override should do or return and when to call the base implementation.
