## Informational pages

For the about, cookie policy, and privacy policy pages, import `metadata` from [the root layout](../layout.tsx) as `rootMetadata`. Spread `...rootMetadata.openGraph` into the page's `openGraph` object, then set `url` to `https://shanebonkowski.com/main/<page-name>/`. This keeps shared previews in sync with the site while pointing each link to the correct page.

For example, the About page inherits the site's preview image and overrides only the URL. Keep the spread first so the root URL cannot overwrite the page URL.

```tsx
import { metadata as rootMetadata } from "@/app/layout";

export const metadata = {
  openGraph: {
    ...rootMetadata.openGraph,
    url: "https://shanebonkowski.com/main/about/",
  },
};
```

Wrap the page's `h1` and content in a `written-content-container` for consistent spacing. Give the wrapper an ID matching the page directory. When copying a page, update the ID and heading. The heading identifies the page, so leave the layout `div` unlabeled. See the [About](about/page.tsx) and [Cookie Policy](cookie-policy/page.tsx) pages for examples of how to arrange headings and paragraphs inside the container.

For each page under `app/main`, the architecture tests check the Open Graph settings and look for an `h1` inside a `written-content-container`. The wrapper tag and the rest of the layout can vary by page.
