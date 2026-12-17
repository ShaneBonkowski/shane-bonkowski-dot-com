## Publishing a comic

Each series has one page, one cover, and one home page card. Each installment has its own image, number, date, and direct link. Prepare the image first, then follow either [the steps for an existing series](#adding-a-comic-to-an-existing-series) or [the steps for a new series](#creating-a-new-series-or-a-one-off-comic).

### Prepare the comic image

Install [file-utilities](https://github.com/ShaneBonkowski/file-utilities#installation) for the image commands. If you used a virtual environment, activate it before running the commands from the website root.

1. Save the full-size PNG in `public/pngs/comics/`. Only the series cover needs to be 500 × 422 pixels.
2. Convert the comic to WebP using [image_convert](https://github.com/ShaneBonkowski/file-utilities/blob/main/src/file_utilities/tools/image_convert.py) with `--lossless` to keep lettering and linework sharp. This example uses a file named `my-comic-1.png`.

   ```sh
   image_convert public/pngs/comics/my-comic-1.png webp --lossless -o public/webps/comics/
   ```

3. Use the WebP path, such as `/webps/comics/my-comic-1.webp`, for the comic's `imageUrl`. Record its actual pixel dimensions in `contentImageWidth` and `contentImageHeight`.

4. Set `imageAlt` to a description of this installment. Screen readers use this alt text to describe the comic to someone who cannot see it. Include the action, dialogue in the image, and visual details the joke depends on. Avoid repeating `captionOrTitle` because screen readers can read the text below the comic. See Southward Falls #26 in [comic-data.ts](../../src/data/comic-data.ts) for an example of how the alt text describes the man's paintbrush and the black stripes dripping off the horse.

### Adding a comic to an existing series

1. In [comic-data.ts](../../src/data/comic-data.ts), find the series and copy its newest entry to the top of the same array.
2. Update the image path and dimensions, `imageAlt`, `captionOrTitle`, and `dateISO` (`YYYY/MM/DD`). The series card uses the most recent publication date.
3. Set `comicNum` to one more than the highest number in the series. The reader uses these numbers for navigation and treats the highest number as the latest comic. Keep existing numbers unchanged so links to older comics still work.
4. Run `npm run dev` and open the series with the new number in the URL. For example, use `/comics/southward-falls/?comic=27` for comic 27. Check the caption and image, then use the previous button to make sure it takes you to comic 26.
5. Check the existing series card on the home page. It should keep its cover and use the latest publication date for sorting. The next build creates an RSS entry linking directly to the new comic. You can stop here.

### Creating a new series or a one-off comic

#### 1. Add the series data

In [comic-data.ts](../../src/data/comic-data.ts), choose a new key such as `my_series` and give it an array containing the first comic. Copy the fields from an existing entry and update the image path, dimensions, `imageAlt`, `captionOrTitle`, and `dateISO` (`YYYY/MM/DD`). Start with `comicNum: 1`. A one-off comic uses an array with one entry.

Keep track of both names as you work. In this example, `my_series` is the lookup key in the data files. The directory `my-series` gives readers the URL `/comics/my-series/`.

#### 2. Create the series page

1. Duplicate an existing directory under `app/comics/` and rename it, for example to `my-series`. In `page.tsx`, update the title, subtitle, and description in `comicMetadata`.
2. Set `comicMetadata.firstComicShown` to choose which comic opens when the URL has no `?comic=` number. `"FIRST"` always opens the first comic and `"LAST"` opens the latest. Southward Falls uses `"FIRST_IF_NOT_SEEN_THEN_LAST"` to open the first comic until the reader has seen it, then the latest.
3. Set the sharing URL with `export const metadata = createContentMetadata(comicMetadata, "/comics/my-series/");`. Replace `my-series` with the directory name.
4. Pass `comicMetadata={comicMetadata}` and `childrenComicsData={comicData["my_series"]}` to `ComicContentLoader`. Use the key you chose in step 1.
5. Keep the loader inside `Suspense` because it reads the comic number from the URL. See [Southward Falls](southward-falls/page.tsx) for an example of how to use the `fallback` prop to show a message while the comic loads.

#### 3. Create the series cover

Create a custom 500 × 422 WebP or use [image_resize](https://github.com/ShaneBonkowski/file-utilities/blob/main/src/file_utilities/tools/image_resize.py) to resize a copy of the first comic. Use a different output filename so the full-size comic stays intact.

```sh
image_resize public/webps/comics/my-comic-1.webp 500 422 -o public/webps/comics/my-series-cover-art.webp
```

Set `comicMetadata.coverImageUrl` to the series cover, for example `/webps/comics/my-series-cover-art.webp`.

#### 4. Add the series to the home page

1. Copy an existing comic series card to the top of `contentBoxData` in [content-box-data.ts](../../src/data/content-box-data.ts). Update its title, description, and search tags.
2. Set `linkUrl` to the series route (for example, `/comics/my-series`) and `imageUrl` to the series cover.
3. Set `childDataKey: "my_series"` using the key from step 1. The page reads `childrenComicsData`, while the RSS generator uses `childDataKey` to find the installments. A copied key can send subscribers entries from a different series even when the page looks right.
4. Update the `comicData["my_series"]` lookup inside `dateISO` to use the same key. Keep the date calculation so the next installment automatically moves the series up the home page.
5. Run `npm test` to check that the series exists and that the page and card use the same key. Run `npm run dev` and open the card to confirm the page displays the full-size comic. Check the date lookup yourself because the key check does not inspect that calculation.
