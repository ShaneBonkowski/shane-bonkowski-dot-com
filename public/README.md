## Public static assets

Keep files that the browser should request directly in `public/`. These can include images, icons, fonts, and site verification files. For example, the [Follow.it verification file](verification-follow_it-FuM824HaauE8Nq9z8C75.html) sits directly in `public/` so Follow.it can find it at the root of the site.

Next.js copies these assets into `out/` during the static build. The [deployment workflow](../.github/workflows/README.md) removes PNGs from `out/` before publishing, so a PNG can load locally and still be missing from the live site. Keep the originals in `public/pngs/` and use the WebP versions on the site.

### Preparing images

Install [file-utilities](https://github.com/ShaneBonkowski/file-utilities#installation) to use `image_convert` and `image_resize`. If you installed it in a virtual environment, activate that environment first.

1. Keep the original PNG in `public/pngs/<category>/`. Use [image_convert.py](https://github.com/ShaneBonkowski/file-utilities/blob/main/src/file_utilities/tools/image_convert.py) to save a WebP in `public/webps/<category>/`. For artwork and comics, use `--lossless` to preserve detail.
2. Content cards use **500 × 422** covers. If the image needs resizing, use [image_resize.py](https://github.com/ShaneBonkowski/file-utilities/blob/main/src/file_utilities/tools/image_resize.py) on a copy so the full-size image stays intact.
3. Drop `public` from the URL because the site serves its contents at the root. For example, use `/webps/art/strange-love-cover-art.webp` for the card and `/webps/art/strange-love.webp` for the artwork.

The two commands use `-o` differently. Give `image_convert` an output **directory**. It keeps the original filename and changes the extension. Give `image_resize` an output **filename**, including the extension. Omitting it resizes the input file in place. See the [art guide](../app/art/README.md) for an example of how to create both files while preserving the original.
