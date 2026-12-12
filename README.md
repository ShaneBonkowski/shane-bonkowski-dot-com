# Shane's Games (aka shane-bonkowski-dot-com)

This is a collection of source code and content created by Shane Bonkowski for [shanebonkowski.com](https://shanebonkowski.com/), from writing, to art, to games and more.

Bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Tech Stack

This project uses the following technologies:

- [Next.js](https://nextjs.org/): A React framework for building static and server-rendered applications.
- [Tailwind CSS](https://tailwindcss.com/): A utility-first CSS framework.

## Publishing content

Start with the guide for what you're adding. Each one walks through the files to copy, the images to prepare, and how to check the result locally.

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

Use `Prettier - Code Formatter` for JavaScript, HTML, and CSS. Follow the existing formatting and see the relevant folder README for local conventions, including [app pages](app/README.md), [game source](src/games/README.md), [shared components](src/components/README.md), and [content data](src/data/README.md).

Use comments to explain decisions that someone editing the code could easily undo by mistake. For example, explain why a scene loads inside a browser effect and what would break if the import moved to the top of the file. If you deliberately change a convention, update the relevant README and the ESLint rule or architecture test that enforces it.
