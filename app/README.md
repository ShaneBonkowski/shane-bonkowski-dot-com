## Next.js App

### File Naming Conventions

App Router pages are named `page.tsx`. Their directory determines the URL. For example, `app/main/about/page.tsx` is `/main/about/`. The home page is `app/page.tsx`.

- Use PascalCase for the page component, as in `export default function Page() { ... }`. See [naming components and helpers](../src/components/README.md#naming-components-and-helpers) for examples of how to distinguish a component from a function it calls.

### Site-wide structure

- [The root layout](layout.tsx) remains a server component so it can export metadata. Put interactive behavior in a client component inside the layout. For example, [PointerInputProvider](../src/components/PointerInputProvider.tsx) wraps the shared header, footer, cookie notice, route content, and client helpers so they agree on when to show hover effects as someone switches between touch and a mouse.
- The layout already wraps the current route in `<main>`. Return the page's own content from `page.tsx` so each page shares the same header, footer, and main content area.
- [The home page](page.tsx) uses [content box data](../src/data/README.md) for search, cards, and pagination.
- The [main pages](main/README.md) and not-found page use the shared `written-content-container`.

### Content pages

For [stories](writing/README.md), [artwork](art/README.md), [comics](comics/README.md), and [games](games/README.md), export the result of `createContentMetadata` as `metadata`. Pass the page's data object and its route with a trailing slash. Next.js uses this export for the page title, description, and social previews.

The [static export configuration](../next.config.ts) uses trailing slashes. For example, a story in `app/writing/the-moon/` passes `"/writing/the-moon/"` to `createContentMetadata`. Check this argument after copying a page. Renaming the folder changes where the page loads, but the old argument would still send the original URL to social sites.

If the page uses a loader, pass it the original data object. The [metadata helper](../src/utils/content-metadata.ts) uses `coverImageUrl` for previews, while the loader can display a different image on the page. See the [art guide](art/README.md#without-a-caption) for an example of how to use `imageMetadata` for both.

Run `npm test` from the repository root. The tests automatically pick up new pages in these four directories and check their metadata paths and home page links. Run `npm run dev` and open the page from its card to check the images and layout in a browser.
