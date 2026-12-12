## Creating a new `game` page

The page in `app/games/` gives the game a URL and a sharing preview. The matching folder in `src/games/` holds the playable game. You need both before you can open the game in a browser.

### 1. Create the game `page`.

1. Copy `app/games/game-template/` to `app/games/{game-name}/`. If you're starting a new game, also copy `src/games/game-template/` to `src/games/{game-name}/`. The two directory names must match.
2. In the new `page.tsx`, update the title, description, `coverImageUrl`, and `imageAlt` in `gameMetadata`.
3. Change the `GameComponent` import to `@/src/games/{game-name}/components/GameComponent`. Keep `<GameComponent />` in the page's return statement. If the import still points at `game-template`, your new URL will load the template even after you change the title.
4. Update the route in the metadata export so sharing previews point to your game. For example, a game in `app/games/my-game/` uses `export const metadata = createContentMetadata(gameMetadata, "/games/my-game/");`.

See [the template page](game-template/page.tsx) for an example of how the metadata and component fit together. Follow the [game source guide](../../src/games/README.md) to adapt the scene, loading screen, and cleanup.

### 2. Create a cover image for the game.

Install [file-utilities](https://github.com/ShaneBonkowski/file-utilities#installation) for the image commands. If you used a virtual environment, activate it before running the commands.

1. Save your PNG in `public/pngs/games/`. If it is already 500 × 422 pixels, save it as `my-game-cover.png` and run only the conversion command below. Otherwise, use [image_resize](https://github.com/ShaneBonkowski/file-utilities/blob/main/src/file_utilities/tools/image_resize.py) with a separate output filename to preserve the original.
2. Convert the cover to WebP with [image_convert](https://github.com/ShaneBonkowski/file-utilities/blob/main/src/file_utilities/tools/image_convert.py). For example, run these commands from the website root for a larger source image.

   ```sh
   image_resize public/pngs/games/my-game.png 500 422 -o public/pngs/games/my-game-cover.png
   image_convert public/pngs/games/my-game-cover.png webp -o public/webps/games/
   ```

3. Set `gameMetadata.coverImageUrl` to the resulting WebP path, for example `/webps/games/my-game-cover.webp`. Describe the cover in `imageAlt`. These fields supply the sharing preview.
4. In the copied `src/games/{game-name}/components/GameComponent.tsx`, set `coverImage` on `GameLoadingScreen` to the same WebP path. The [template loading screen](../../src/games/game-template/components/GameComponent.tsx) has its own Better Boids image, so changing the page metadata alone leaves that image in place.

### 3. Create a content box for the game in `/src/data/content-box-data.ts`.

1. Copy a local game entry to the top of `contentBoxData` in [content-box-data.ts](../../src/data/content-box-data.ts). Update the title, description, `dateISO` (`YYYY/MM/DD`), and search tags.
2. Set `linkUrl` to `/games/{game-name}` and `imageUrl` to the WebP cover from step 2. The card supplies the home page and RSS entry. The template has no card because it is a development example.
3. Run `npm test` to check the route and game entry point. Then run `npm run dev` and open the game from its home page card. Check the cover on both the card and loading screen, then confirm the screen fades out and the game responds to input.
