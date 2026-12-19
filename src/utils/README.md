## Utilities

Keep reusable TypeScript functions here so pages that perform the same task follow the same rules. Use kebab-case for multiword filenames and camelCase for functions. For example, [`content-metadata.ts`](content-metadata.ts) exports `createContentMetadata`.

### Generating page metadata

Pass the page data and route to [`createContentMetadata`](content-metadata.ts). For example, `createContentMetadata(storyMetadata, "/writing/the-moon/")` uses the story title, description, and cover for sharing previews. The helper prepends the site origin to the route and `coverImageUrl`, so both paths should start with `/`. It uses `imageAlt` when supplied and falls back to the description.

See the [content page guide](../../app/README.md#content-pages) for an example of how to keep the preview URL in sync with the route.

### Rendering HTML in the browser

If you only need to display text, render it as JSX text. When you need to insert HTML, check where it comes from and when it will be rendered. Use [`sanitizeHtml`](sanitize.ts) in the browser after mount. It calls DOMPurify and preserves link attributes such as `target` and `rel` by default. ESLint restricts direct runtime imports of DOMPurify in `app` and `src` to this utility.

**During server rendering and static generation, `sanitizeHtml` returns the original string unchanged.** Next.js can prerender a component marked `"use client"`. Keep untrusted HTML out of that initial render and only insert it once the browser has sanitized it.
