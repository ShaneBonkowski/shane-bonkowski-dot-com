## Content data

The home page, search, and RSS feed all use [content-box-data.ts](content-box-data.ts). A page can load at its URL and still be missing from all three if it has no card.

### Adding a card

1. Copy an entry of the same `contentType` to the top of `contentBoxData`. Keep the newest entries first. The type (`games`, `writing`, `art`, or `comics`) determines the card icon and which category filter includes it.
2. Update the title and description shown on the card. Add a comma-separated string of `searchTags` for terms a reader might use that are missing from the title and description. Search checks all three fields and ignores capitalization. For example, searching for `Tarot` finds _The Moon_ through its tags.
3. Set `linkUrl` to the page route and `imageUrl` to the WebP cover. For example, _The Moon_ uses `/writing/the-moon` and `/webps/writing/the-moon.webp`. Keep `openInNewTab: false` for a local page. For an external game that should open in another tab, use its full URL and `openInNewTab: true`.
4. Set `dateISO` to the publication date in `YYYY/MM/DD` format. For example, _The Moon_ displays `July 13, 2024` on the page and uses `"2024/07/13"` on its card. The home page and RSS feed sort by this date. A recent, unseen card can display a **New** badge for up to 30 days.
5. For a comic series, use the same key in `childDataKey` and the card's `dateISO` lookup. For example, Southward Falls uses `childDataKey: "southward_falls"` and reads the latest date from `comicData["southward_falls"]`. This lets the feed find each installment and the card track whether the reader has seen the newest one. For other content, keep `childDataKey` set to `null`.
6. Run `npm test` to check that each published game, story, artwork, and comic series has one matching card. The route check excludes external links and the unlisted game template. With `npm run dev` running, filter by category, search for one of the new tags, and open the card to confirm the image and destination are correct.

### Adding a comic to an existing series

Add the installment to the top of its series in [comic-data.ts](comic-data.ts). Give it the next `comicNum` and set `dateISO` to its publication date. The home page updates the existing series card, and the RSS feed creates a separate entry for the new comic. See the [comic guide](../../app/comics/README.md#adding-a-comic-to-an-existing-series) for an example of how to open the new comic by number.

### Changing the data structure

Use kebab-case for multiword filenames and camelCase for the variables they export. For example, [`content-box-data.ts`](content-box-data.ts) exports `contentBoxData`.

Check the [content types](../types/content-props.ts) and [how the RSS feed uses these files](../../documentation/newsletter-documentation/README.md#how-it-works). If you introduce a new data source, update [generate-rss.ts](../scripts/generate-rss.ts) so its entries appear in the feed.
