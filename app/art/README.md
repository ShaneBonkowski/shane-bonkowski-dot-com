## Creating a new `art` page

Prepare two images. Readers see the full-size artwork when they open the page. The home page card and sharing preview use a smaller cover so you can choose a different crop without cutting anything off the artwork itself.

### 1. Prepare the full-size artwork

Install [file-utilities](https://github.com/ShaneBonkowski/file-utilities#installation) for the image commands. If you used a virtual environment, activate it before running the commands from the website root.

1. Save the original PNG in `public/pngs/art/`. Keep its original dimensions. Only the cover needs to be 500 × 422 pixels.
2. Use [image_convert](https://github.com/ShaneBonkowski/file-utilities/blob/main/src/file_utilities/tools/image_convert.py) with `--lossless` to preserve fine details. Replace `my-art` in the examples with your artwork's filename without the extension.

```sh
image_convert public/pngs/art/my-art.png webp --lossless -o public/webps/art/
```

### 2. Create the art `page`.

- Copy an existing artwork directory in `app/art/`, including its `page.tsx`. For example, [Quite the Leap](quite-the-leap/page.tsx) shows where to enter the image details for a portrait-oriented piece.
- Rename the duplicated art directory to `{art-name}`, for example `my-art`.
- Update `imageMetadata` with the title, artist (`subtitle`), description, date, and image details. Set `artContent: true` so the loader fits the artwork to the viewport and skips the reading-time estimate used for stories.
- Set `contentImageUrl` to the full-size WebP, for example `/webps/art/my-art.webp`. Set `contentImageWidth` and `contentImageHeight` to its actual pixel dimensions. These tell the browser how much space to reserve while the image loads. For example, Quite the Leap uses `1080` and `1350` here even though its cover is 500 × 422.
- Set `contentImageAlt` to a description of the artwork. Screen readers use this alternative text (alt text) to describe the image to someone who cannot see it. Describe the subject and the visual details that matter to the piece. Avoid repeating the title or optional caption because screen readers can read both directly from the page. See [Strange Love](strange-love/page.tsx) for an example of how the alt text describes the two figures while the caption adds a line of poetry.
- Export `metadata` with the page's `/art/{art-name}/` path as shown below. Next.js uses this for the page title and sharing preview.
- Pass `imageMetadata` to `WrittenContentLoader`. The loader already displays the title, subtitle, artwork, and date.

#### Without a caption

If you have no extra text to show below the artwork, remove the copied paragraph group and everything inside it. Use a self-closing loader as shown below. Even an empty group counts as content and would leave divider lines below the image.

```tsx
export const metadata = createContentMetadata(imageMetadata, "/art/my-art/");

export default function Page() {
  return <WrittenContentLoader {...imageMetadata} />;
}
```

#### With a caption

Keep the same `metadata` export. In `Page`, add a paragraph group inside the loader for the caption below the artwork.

```tsx
export default function Page() {
  return (
    <WrittenContentLoader {...imageMetadata}>
      <WrittenContentParagraphGroup>
        <WrittenContentParagraphElement>
          A caption for the artwork.
        </WrittenContentParagraphElement>
      </WrittenContentParagraphGroup>
    </WrittenContentLoader>
  );
}
```

For a second paragraph, add another `WrittenContentParagraphElement` right after the first one in the same group. Use the group even in the case of a single paragraph. An example of this can be seen in [Strange Love](strange-love/page.tsx).

The group sets `isFirst` and `isLast` automatically. This keeps the spacing between paragraphs and removes extra space above and below the caption. Avoid wrapping the paragraphs in a `<div>` because the group would pass those settings to the `<div>` instead.

### 3. Create a cover image for the artwork.

Use [image_resize](https://github.com/ShaneBonkowski/file-utilities/blob/main/src/file_utilities/tools/image_resize.py) to make a 500 × 422 cover. Give `-o` a separate filename so resizing leaves the full-size artwork intact. The command stretches the input to those dimensions. If the proportions differ, crop a copy to the cover's proportions first and use that copy as the input.

```sh
image_resize public/webps/art/my-art.webp 500 422 -o public/webps/art/my-art-cover-art.webp
```

Set `imageMetadata.coverImageUrl` to `/webps/art/my-art-cover-art.webp` so sharing previews use the smaller image.

### 4. Create a content box for the art in `/src/data/content-box-data.ts`.

1. Copy an artwork entry to the top of `contentBoxData` in [content-box-data.ts](../../src/data/content-box-data.ts). Update the title, description, `dateISO` (`YYYY/MM/DD`), and search tags.
2. Set `linkUrl` to `/art/{art-name}` and `imageUrl` to the same cover path you used for `coverImageUrl`.
3. Run `npm test` to check the metadata path, card link, and caption structure. Then run `npm run dev` and open the card on the home page. Check that the cover looks right at card size, that the full artwork is visible on the page, and that divider lines appear only when there is a caption.
