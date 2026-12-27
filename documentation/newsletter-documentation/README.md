# Newsletter / RSS Feed Documentation

The site publishes new content through RSS (Really Simple Syndication), an XML feed that readers can subscribe to. Add [feed.xml](https://shanebonkowski.com/feed.xml) to an RSS reader or [subscribe by email through Follow.it](https://follow.it/shane-s-games?leanpub).

### Why use RSS for the newsletter?

The site publishes one file at a stable address. An RSS reader checks that address for new entries and displays them to the reader. For people who prefer email, Follow.it checks the same feed and emails subscribers automatically. This keeps subscriber management and email delivery outside the website. Publishing a new story takes no separate newsletter or email campaign.

## How It Works

1. Add the new page's card to [content-box-data.ts](../../src/data/content-box-data.ts). For a new comic in an existing series, add the comic to [comic-data.ts](../../src/data/comic-data.ts) instead. Each comic gets its own feed entry.
2. When you push to `main`, the [deployment workflow](../../.github/workflows/README.md) runs `npm run build`. Once Next.js exports the site, npm automatically runs `postbuild` from [package.json](../../package.json).
3. The [RSS generator](../../src/scripts/generate-rss.ts) writes `out/feed.xml` from the content data. The [sitemap generator](../../src/scripts/generate-sitemap.ts) writes `out/sitemap.xml` from the routes in the build.
4. Firebase publishes [the feed](https://shanebonkowski.com/feed.xml) and [the sitemap](https://shanebonkowski.com/sitemap.xml) with the site. Feed readers and Follow.it can then pick up new entries.

### Why the feed and sitemap have different entries

The feed answers "What was published?" The sitemap lists pages that the build exported. This matters for comics because each series has one page and many installments.

For example, Southward Falls #26 has its own feed entry pointing to `/comics/southward-falls/?comic=26`. The sitemap lists `/comics/southward-falls/` once. Publishing #27 adds a feed entry without creating another route. The feed also uses the full link as the entry identifier (`guid`), so keep published comic numbers stable.

## Developer Notes

### Adding new data types

If you add a content source outside `content-box-data.ts` or `comic-data.ts`, update `generate-rss.ts` to include its entries. Decide what readers should receive individually. For example, the generator uses one item per story and expands each comic series into one item per installment. Check the title, link, publication date, category, and unique `guid` in the generated XML.

### Regenerating the feed and sitemap locally

From the repository root, run a full build the first time or whenever you add, rename, or remove a page.

```sh
npm run build
```

If only the content data changed, you can regenerate both files using the existing `out/` directory and `.next/prerender-manifest.json`. The feed generator reads the current data directly. The sitemap generator reads the route list saved by the last Next.js build, so running `postbuild` alone cannot discover a new page or refresh its exported HTML.

```sh
npm run postbuild
```

Open `out/feed.xml` and look for the new title and link. For a new page, also check that its URL appears in `out/sitemap.xml`. Neither local command publishes the files.

### Maintenance

Keep the [Follow.it ownership verification file](../../public/verification-follow_it-FuM824HaauE8Nq9z8C75.html) in `public/` so Follow.it can verify the site. Use the [Follow.it dashboard](https://follow.it/offered-feed/shane-s-games/) to manage the feed and view followers.
