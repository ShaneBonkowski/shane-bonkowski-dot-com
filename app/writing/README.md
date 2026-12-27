## Creating a new `writing` page

The document converter turns the story body into JSX that you can paste into `page.tsx`. You enter the title, author, and date separately so the page can display them once above the story. The home page card also has its own description and search tags.

### 0. Write the story in the required format

Install [file-utilities](https://github.com/ShaneBonkowski/file-utilities#installation) for the document and image commands. If you used a virtual environment, activate it before running the commands.

**Requirements:**

- Write your story in **Google Docs** or **Microsoft Word**.
- Include a header at the top of the document in this exact format:

```
<title>
<author>
<date>
```

**Example:**

```
The Moon
Shane Bonkowski
7-6-24
```

- **Supported formatting:** italics, bold, paragraph structure, left/right/center/justified text alignment.
- **Reminder:** Stories published here are typically "justified" or "centered". Make sure that the format of the text on the document makes sense prior to moving on to the next steps. If the text is "left" or "right" alignment, it is probably wrong.
- **Export:** Save as `.docx` format and download locally.

Put the date on its own line using hyphens, as in `7-6-24`. The converter discards everything through the first paragraph containing a date in this format. If it finds no match, the header stays in the story body.

Use blank lines consistently. If the converter finds a single blank paragraph between two blocks of text, it treats blank paragraphs as separators throughout the body. Consecutive lines within a block then become line breaks in one paragraph. This is useful for a poem with several lines per stanza. For prose, check that an accidental blank line hasn't combined several paragraphs.

### 1. Create the story `page`.

- Duplicate one of the existing stories in `/app/writing`.
- Rename the duplicated story directory to `{story-name}`.
- Enter the title, author (`subtitle`), date, and description in `storyMetadata` yourself. The converter only generates the story body.
- Export `metadata` for the page title and sharing preview. For example, a story in `app/writing/my-story/` uses `export const metadata = createContentMetadata(storyMetadata, "/writing/my-story/");`.
- Pass `storyMetadata.title` as the `pageName` for `ResumeScrollProgress`. The browser stores the reading position under that title. Leaving a copied title in place would make two stories share a saved position.
- Place each `WrittenContentParagraphElement` directly inside a `WrittenContentParagraphGroup` within the loader. The group sets `isFirst` and `isLast` for you to remove extra space above and below the story. See [The Moon](the-moon/page.tsx) for an example of how to group several paragraphs and italicize one of them.

#### Convert and insert the story body

1. From the folder containing the exported document, run [docx_to_written_content](https://github.com/ShaneBonkowski/file-utilities/blob/main/src/file_utilities/tools/docx_to_written_content.py). For example, `docx_to_written_content my-story.docx` creates `my-story_written_content.txt` beside the document.
2. Copy the entire generated block from the text file, including the opening and closing `WrittenContentLoader` tags.
3. In `page.tsx`, replace the old loader and everything inside it with that block. Leave `ResumeScrollProgress` in place above the loader.
4. Check that the new block starts with `<WrittenContentLoader {...storyMetadata}>` and that the generated `fontStyle` and `textAlign` values match your document.
5. If a whole paragraph is bold, replace `fontStyle="bold"` with `className="font-bold"` on that paragraph. The converter uses `fontStyle` for whole paragraphs, but CSS controls bold text through font weight.

### 2. Create a cover image for the story.

1. Save the PNG in `public/pngs/writing/`. If it is already 500 × 422 pixels, save it as `my-story.png` and run only the conversion command below. Otherwise, use [image_resize](https://github.com/ShaneBonkowski/file-utilities/blob/main/src/file_utilities/tools/image_resize.py) with `-o` to resize a copy and preserve the original.
2. Use [image_convert](https://github.com/ShaneBonkowski/file-utilities/blob/main/src/file_utilities/tools/image_convert.py) to save the cover as a WebP. For example, run these commands from the website root for a larger source image.

   ```sh
   image_resize public/pngs/writing/my-story-original.png 500 422 -o public/pngs/writing/my-story.png
   image_convert public/pngs/writing/my-story.png webp -o public/webps/writing/
   ```

3. In `storyMetadata`, set `coverImageUrl` to `/webps/writing/my-story.webp` for sharing previews. Set `contentImageUrl` to the image readers will see above the story. If you use the same cover, set `contentImageWidth` to `500` and `contentImageHeight` to `422`. If you use a different illustration, enter that illustration's actual dimensions.

4. Set `contentImageAlt` to a description of the illustration above the story. Screen readers use this alt text to describe the image to someone who cannot see it. Focus on the visual details and avoid repeating the story title because screen readers can read it from the page heading. For example, the alt text in [The Moon](the-moon/page.tsx) describes a golden moon with a face hanging between two towers.

### 3. Create a content box for the writing in `/src/data/content-box-data.ts`.

1. Copy a story entry to the top of `contentBoxData` in [content-box-data.ts](../../src/data/content-box-data.ts). Update the title, description, `dateISO` (`YYYY/MM/DD`), and search tags.
2. Set `linkUrl` to `/writing/{story-name}` and `imageUrl` to the WebP cover from step 2.
3. Run `npm test` to check the card link, metadata, and paragraph structure. Run `npm run dev` and open the story from the home page. Compare the first and last paragraphs with the document, check the alignment and emphasis, and make sure the header appears only once.
4. For a story long enough to scroll, check the saved reading position. For example, [The Moon](the-moon/page.tsx) uses `threshold={200}`. Scroll more than 200 pixels, leave the page, and reopen it in the same browser. Choose **Yes** when asked to pick up where you left off and check that you return to the saved position.
