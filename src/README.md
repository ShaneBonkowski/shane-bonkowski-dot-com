## Source Code

Route pages and the root layout live in [`app`](../app/README.md). Use `src/` for the code and data those pages need. Which file to edit depends on what you want to change.

| What you're changing                              | Where to start                                                                                                                                                                            |
| ------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| A title, cover, or search tag on a home page card | [Content data](data/README.md). Page metadata and card data are stored separately, so check both when renaming a page.                                                                    |
| A control or layout used on several pages         | [Shared React components](components/README.md) and [site styles](styles/README.md). Check the other pages that use the same component.                                                   |
| A game scene, overlay, or background              | [Game source](games/README.md). Keep game-specific files together so a change stays local to that game.                                                                                   |
| Logic shared by several components                | [Utilities](utils/README.md) for reusable functions, [hooks](hooks/) for React behavior, and [events](events/) for communication such as a game signaling that it has loaded.             |
| The fields a page or card accepts                 | [Types](types/). Check the corresponding data and the code that reads it when changing a field.                                                                                           |
| What appears in the RSS feed or sitemap           | [Build scripts](scripts/). Follow the [local generation steps](../documentation/newsletter-documentation/README.md#regenerating-the-feed-and-sitemap-locally) to check the resulting XML. |

### TypeScript conventions

Use camelCase for variables and functions, and PascalCase for classes and React components. See [naming components and helpers](components/README.md#naming-components-and-helpers) for an example of how the distinction affects JSX.

Use `===` and `!==` unless you deliberately need type coercion. For example, `value == null` checks for both `null` and `undefined`.
