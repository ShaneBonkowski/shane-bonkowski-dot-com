import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import ts from "typescript";
import {
  component,
  directories,
  element,
  find,
  importedName,
  readSource,
  root,
  staticString,
} from "./architecture-helpers.mjs";

// How to read this file
//
// For a first pass, open app/writing/the-moon/page.tsx alongside this file.
// Start at `const pages` below and follow the test for "/writing/the-moon".
//
//   1. The folder name tells us which URL to expect.
//   2. checkContentPage calls contentMetadata to check the sharing URL and
//      learn the name of the object the page uses ("storyMetadata").
//   3. writtenPage follows that name into the loader and reading progress
//      prompt. It also checks where the story's paragraphs are placed.
//   4. A separate test compares all page URLs with the home page cards.
//
// If a test fails, start with the route in its name and the message at the
// end of the failed assertion. The lines joined by `&&` describe the pieces
// of source code we expect to find, from the outside in. Each check makes
// it safe to inspect the next piece. See architecture-helpers.mjs for a
// drawing of the tree TypeScript builds from a single JSX tag.

const app = path.join(root, "app");

// Reading JSX props
//
// For example, start with `<ResumeScrollProgress pageName={storyMetadata.title} />`.
// `attribute(resume, "pageName")` gives us the entire `pageName={...}` prop.
// `expression(...)` then gives us the `storyMetadata.title` part inside the braces.
function attribute(node, name) {
  // For paired tags the props live on the opening tag. A self-closing tag
  // already has its own list of props.
  const opening = ts.isJsxElement(node) ? node.openingElement : node;
  return opening.attributes.properties.find(
    (prop) => ts.isJsxAttribute(prop) && prop.name.text === name,
  );
}

function expression(prop) {
  // We only unwrap braces here. Use staticString for plain text props
  // such as `className="written-content-container"`.
  return prop && prop.initializer && ts.isJsxExpression(prop.initializer)
    ? prop.initializer.expression
    : undefined;
}

// Reading values from declarations and objects
//
// For example, given `const imageMetadata = { artContent: true }`,
// `variable(source, "imageMetadata")` returns the node for the whole object.
// `property(object, "artContent")` then returns the node for `true`.
// Both helpers return the code on the right side, called the initializer.
function variable(source, name, exported = false) {
  // Restrict metadata lookup to top-level declarations. Next.js reads the
  // page's exported metadata, not a local variable inside a component.
  for (const statement of source.statements) {
    if (!ts.isVariableStatement(statement)) continue;
    // Pass `true` when looking for `export const metadata = ...`. The
    // page's own `const storyMetadata = ...` can stay private to the file.
    if (
      exported &&
      !statement.modifiers?.some(
        (modifier) => modifier.kind === ts.SyntaxKind.ExportKeyword,
      )
    )
      continue;
    // One statement can declare several names, as in `const a = 1, b = 2`.
    // Pick the declaration for the requested name before reading its value.
    const declaration = statement.declarationList.declarations.find(
      (item) => ts.isIdentifier(item.name) && item.name.text === name,
    );
    if (declaration) return declaration.initializer;
  }
}

function property(object, name) {
  // We can read a field written directly in `{ title: "The Moon" }`.
  // If the value comes from a function call, we don't run it to discover
  // its fields. A missing or unrecognized field gives us undefined.
  if (!object || !ts.isObjectLiteralExpression(object)) return;
  return object.properties.find(
    (item) =>
      ts.isPropertyAssignment(item) &&
      (ts.isIdentifier(item.name) || ts.isStringLiteral(item.name)) &&
      item.name.text === name,
  )?.initializer;
}

// Check the sharing metadata for every story, artwork, comic series, and game
//
// For example, The Moon exports the result of this call.
//   `createContentMetadata(storyMetadata, "/writing/the-moon/")`
// We check the function name first, then its two arguments.
function contentMetadata(source, route) {
  const helper = importedName(
    source,
    "@/src/utils/content-metadata",
    "createContentMetadata",
  );
  assert.ok(helper, "Import createContentMetadata");
  // `metadata` here is the call itself. For a call like `makePage(a, b)`,
  // TypeScript calls `makePage` the expression and `[a, b]` the arguments.
  // Compare the expression with the helper's local name from the import.
  const metadata = variable(source, "metadata", true);
  assert.ok(
    metadata &&
      ts.isCallExpression(metadata) &&
      ts.isIdentifier(metadata.expression) &&
      metadata.expression.text === helper,
    "Export metadata created with createContentMetadata",
  );
  // In our example `data.text` is "storyMetadata". The URL must match the
  // folder plus a trailing slash. Copying a page and forgetting this path
  // would give the new page the old page's URL in sharing previews.
  const [data, url] = metadata.arguments;
  assert.ok(data && ts.isIdentifier(data), "Pass the page's metadata object");
  assert.ok(
    url && ts.isStringLiteral(url) && url.text === `${route}/`,
    `Use ${route}/ as the metadata path`,
  );
  // Make sure the name refers to a declaration in this file. Pass the name
  // back so the next check can look for that same name in the JSX.
  assert.ok(variable(source, data.text), "Define the page's metadata object");
  return data.text;
}

// Stories and artwork

function writtenPage(source, category, metadataName) {
  const loader = component(source, "@/src/components/WrittenContentLoader");
  const opening = ts.isJsxElement(loader) ? loader.openingElement : loader;
  // Look for `<WrittenContentLoader {...storyMetadata}>`. The three dots
  // make this a spread attribute. Its expression is the name after the dots.
  // Sharing one object keeps the visible page and sharing preview in sync.
  assert.ok(
    opening.attributes.properties.some(
      (prop) =>
        ts.isJsxSpreadAttribute(prop) &&
        ts.isIdentifier(prop.expression) &&
        prop.expression.text === metadataName,
    ),
    "Pass the same metadata object to WrittenContentLoader",
  );

  if (category === "art") {
    // Follow `imageMetadata` back to its definition and look for the literal
    // `artContent: true`. This switches the loader to the artwork layout and
    // hides the reading-time estimate that makes sense only for stories.
    assert.equal(
      property(variable(source, metadataName), "artContent")?.kind,
      ts.SyntaxKind.TrueKeyword,
      "Set artContent: true for artwork",
    );
  } else {
    // A story saves the reader's position under its title. A copied title
    // could make two stories share a saved position. For `storyMetadata.title`,
    // check both sides of the dot, `pageName.expression` and `pageName.name`.
    const resume = component(source, "@/src/components/ResumeScrollProgress");
    const pageName = expression(attribute(resume, "pageName"));
    assert.ok(
      pageName &&
        ts.isPropertyAccessExpression(pageName) &&
        ts.isIdentifier(pageName.expression) &&
        pageName.expression.text === metadataName &&
        pageName.name.text === "title",
      "Use the story title for ResumeScrollProgress",
    );
  }

  // Stories need at least one paragraph. Artwork can have a caption or just
  // an image, so first look up the names without requiring either import.
  const groupName = importedName(
    source,
    "@/src/components/WrittenContentParagraphGroup",
  );
  const paragraphName = importedName(
    source,
    "@/src/components/WrittenContentParagraphElement",
  );
  if (category === "writing") {
    assert.ok(
      paragraphName && find(loader, (node) => element(node, paragraphName)),
      "Include the story's paragraphs inside WrittenContentLoader",
    );
  }
  if (!paragraphName) return;

  // Look for the first misplaced paragraph anywhere in the file. Starting
  // at the loader would miss a paragraph accidentally placed outside it.
  //
  //   Loader > Group > Paragraph          passes
  //   Loader > Group > div > Paragraph    fails because the div gets the props
  //   Group > Paragraph outside Loader    fails because the loader misses it
  //
  // `node.parent` goes up exactly one level. The group must be the immediate
  // parent so it can pass `isFirst` and `isLast` to the paragraph for spacing.
  // `findAncestor` keeps walking up, so the loader can be farther away.
  const misplaced = find(source, (node) => {
    if (!element(node, paragraphName)) return false;
    return (
      !element(node.parent, groupName) ||
      !ts.findAncestor(node.parent, (ancestor) => ancestor === loader)
    );
  });
  // Here a successful search means we found a mistake. We want zero matches.
  assert.ok(
    !misplaced,
    "Place each paragraph directly inside WrittenContentParagraphGroup within WrittenContentLoader",
  );
}

// Comic series
//
// Follow Southward Falls through three files. Its page selects the series
// to display, comic-data.ts holds the installments, and content-box-data.ts
// tells the RSS generator which installments belong to the series card.
function comicPage(source, route, metadataName) {
  const loader = component(source, "@/src/components/ComicContentLoader");
  // A link like `?comic=26` selects an installment in the browser. Suspense
  // lets Next.js show the fallback while the loader reads the URL. Walk up
  // from the loader to make sure this Suspense actually surrounds it.
  const suspense = component(source, "react", "Suspense");
  assert.ok(
    ts.findAncestor(loader, (node) => node === suspense),
    "Place ComicContentLoader inside Suspense",
  );
  assert.ok(attribute(suspense, "fallback"), "Provide a Suspense fallback");

  // In `comicMetadata={comicMetadata}` the left side is the prop name.
  // Compare the right side with the object used for the sharing preview.
  const metadata = expression(attribute(loader, "comicMetadata"));
  assert.ok(
    metadata && ts.isIdentifier(metadata) && metadata.text === metadataName,
    "Pass the same metadata object to ComicContentLoader",
  );
  // For example, `childrenComicsData={comicData["southward_falls"]}`
  // contains a bracket lookup, which TypeScript calls an element access.
  // `data.expression` is `comicData` and `data.argumentExpression` is the
  // string inside the brackets. We need that string for the next two checks.
  const dataName = importedName(source, "@/src/data/comic-data", "comicData");
  const data = expression(attribute(loader, "childrenComicsData"));
  assert.ok(
    dataName &&
      data &&
      ts.isElementAccessExpression(data) &&
      ts.isIdentifier(data.expression) &&
      data.expression.text === dataName &&
      ts.isStringLiteral(data.argumentExpression),
    "Pass the series from comicData as childrenComicsData",
  );

  // First check that "southward_falls" actually exists in comic-data.ts.
  // Two matching typos in the page and card would otherwise agree.
  const key = data.argumentExpression.text;
  const comicData = readSource(path.join(root, "src", "data", "comic-data.ts"));
  assert.ok(
    property(variable(comicData, "comicData"), key),
    `Define comicData["${key}"]`,
  );
  // Find the card by URL, then compare its `childDataKey` with the page's
  // key. An old key left on a copied card could send subscribers a different
  // series even though the page itself displays the right comic.
  const box = localBoxes.find((item) => item.route === route);
  assert.equal(
    box?.childDataKey,
    key,
    `Use childDataKey "${key}" in the content box for ${route}`,
  );
}

// Putting the page checks together

function checkContentPage(source, category, route) {
  // Games get the same metadata check here. Their component and Phaser
  // setup are checked separately in game-architecture.test.mjs.
  const metadataName = contentMetadata(source, route);
  if (category === "writing" || category === "art") {
    writtenPage(source, category, metadataName);
  } else if (category === "comics") {
    comicPage(source, route, metadataName);
  }
}

// Start here to follow a real page. Each category gives us a list of folder
// names (slugs). flatMap combines the four lists into one list of pages.
// For example, app/writing/the-moon/ contributes this entry.
//   `{ category: "writing", slug: "the-moon", route: "/writing/the-moon" }`
const pages = ["writing", "art", "comics", "games"].flatMap((category) =>
  directories(path.join(app, category)).map((slug) => ({
    category,
    slug,
    route: `/${category}/${slug}`,
  })),
);

// Register a separate test per folder. The route in the test name tells us
// which page failed, and a new folder gets a test without editing this file.
for (const { category, slug, route } of pages) {
  test(`${route}: page metadata and content`, () => {
    const source = readSource(path.join(app, category, slug, "page.tsx"));
    checkContentPage(source, category, route);
  });
}

// Comparing home page cards with the pages on disk
//
// The page list came from the folders. Build a second, independent list
// from the cards in content-box-data.ts. For example, The Moon's card
// contributes `{ route: "/writing/the-moon", childDataKey: undefined }`.
// Only comic series have a string key for the extra check in comicPage.
function readLocalBoxes() {
  const source = readSource(
    path.join(root, "src", "data", "content-box-data.ts"),
  );
  const boxes = variable(source, "contentBoxData");
  assert.ok(
    boxes && ts.isArrayLiteralExpression(boxes),
    "Define contentBoxData",
  );
  // `boxes` is the node for the array written in the source file.
  // `boxes.elements` gives us one object node per card to inspect.
  const local = [];
  for (const box of boxes.elements) {
    const link = staticString(property(box, "linkUrl"));
    const title = staticString(property(box, "title"));
    assert.ok(link, `Give the content box for "${title}" a literal linkUrl`);
    // External games can link to another site without an app/ folder here.
    // For local links, drop one trailing slash so both URL spellings match
    // the route we built from the folder name.
    if (/^https?:\/\//i.test(link)) continue;
    local.push({
      route: link.replace(/\/$/, ""),
      childDataKey: staticString(property(box, "childDataKey")),
    });
  }
  return local;
}

// Read the cards once. Both the per-series checks and the full comparison
// below need them. If a card has no readable link, this setup step fails
// before the individual page tests run.
const localBoxes = readLocalBoxes();

test("local content box links match the published pages", () => {
  // A page can build without appearing in search, on the home page, or in RSS.
  // The game template is a working example that we deliberately keep unlisted.
  const published = pages
    .map(({ route }) => route)
    .filter((route) => route !== "/games/game-template");
  const links = localBoxes.map(({ route }) => route);
  // Sorting ignores the order of the cards but keeps duplicates. For example,
  // two cards for The Moon would put its route in `links` twice and fail.
  // In the failure output, "actual" comes from cards and "expected" from
  // folders. A route only in "expected" is missing a matching card.
  assert.deepEqual(
    links.sort(),
    published.sort(),
    "Expected exactly one local content box per published route in content-box-data.ts",
  );
});

// Shared layout for every route

test("root layout keeps shared site components inside the pointer provider", () => {
  // The layout exports metadata on the server. The provider lets pages and
  // shared controls agree on whether the current pointer supports hover.
  const source = readSource(path.join(app, "layout.tsx"));
  // `some` asks whether any top-level statement says `"use client"`. The
  // leading `!` turns that into a requirement that none of them do.
  assert.ok(
    !source.statements.some(
      (statement) =>
        ts.isExpressionStatement(statement) &&
        staticString(statement.expression) === "use client",
    ),
    "Keep the root layout a server component so it can export metadata",
  );
  assert.ok(variable(source, "metadata", true), "Export root metadata");
  const provider = component(source, "@/src/components/PointerInputProvider");
  // Finding both tags in layout.tsx is only half the check. For example,
  // if Header moved above the provider, it could no longer read the shared
  // pointer state. Walk up from each child to find this exact provider node.
  for (const name of [
    "GameZoomLock",
    "PageVisitTracker",
    "Header",
    "CookieAgreement",
    "Footer",
  ]) {
    const child = component(source, `@/src/components/${name}`);
    assert.ok(
      ts.findAncestor(child, (node) => node === provider),
      `Put ${name} inside PointerInputProvider`,
    );
  }
  // For the route itself, search in the opposite direction. Start inside
  // the provider, find `<main>`, then look inside it for `{children}`.
  // This is where Next.js inserts the current page into the shared layout.
  const main = find(provider, (node) => element(node, "main"));
  assert.ok(
    main &&
      find(
        main,
        (node) =>
          ts.isJsxExpression(node) &&
          node.expression &&
          ts.isIdentifier(node.expression) &&
          node.expression.text === "children",
      ),
    "Render route children inside the main element",
  );
});

// About, policy, and not-found pages
//
// The pages under app/main/ inherit the site's Open Graph preview settings.
// For example, app/main/about/page.tsx imports `metadata as rootMetadata`
// and exports an object that contains these fields.
//
//   openGraph: {
//     ...rootMetadata.openGraph,
//     url: "https://shanebonkowski.com/main/about/",
//   }
//
// Follow the spread and the URL separately. The spread shares the site's
// preview settings. The URL gives this page its own link when shared.
for (const slug of directories(path.join(app, "main"))) {
  test(`/main/${slug}: inherits root metadata and uses the written content container`, () => {
    const source = readSource(path.join(app, "main", slug, "page.tsx"));
    const rootMetadata = importedName(source, "@/app/layout", "metadata");
    const metadata = variable(source, "metadata", true);
    const openGraph = property(metadata, "openGraph");
    // The repeated `.expression` below follows two different layers.
    // Start with the whole spread `...rootMetadata.openGraph`.
    //   `item.expression`            gives `rootMetadata.openGraph`
    //   `item.expression.expression` gives `rootMetadata` (left of the dot)
    //   `item.expression.name`       gives `openGraph` (right of the dot)
    assert.ok(
      rootMetadata &&
        openGraph &&
        ts.isObjectLiteralExpression(openGraph) &&
        openGraph.properties.some(
          (item) =>
            ts.isSpreadAssignment(item) &&
            ts.isPropertyAccessExpression(item.expression) &&
            ts.isIdentifier(item.expression.expression) &&
            item.expression.expression.text === rootMetadata &&
            item.expression.name.text === "openGraph",
        ),
      "Spread the root Open Graph metadata",
    );
    const url = property(openGraph, "url");
    assert.ok(
      url &&
        ts.isStringLiteral(url) &&
        url.text === `https://shanebonkowski.com/main/${slug}/`,
      "Set the page-specific Open Graph URL",
    );
    checkContentContainer(source);
  });
}

function checkContentContainer(source) {
  // The shared class controls spacing. A page may also set its own width
  // and margins, so split the class list on whitespace and look for one
  // complete class name. The label must be on that same element.
  const container = find(source, (node) => {
    if (!ts.isJsxElement(node)) return false;
    const classes = staticString(attribute(node, "className")?.initializer);
    return (
      classes?.split(/\s+/).includes("written-content-container") &&
      attribute(node, "aria-label")
    );
  });
  // Searching inside the container allows extra wrappers but rules out a
  // heading that belongs to a different part of the page.
  assert.ok(
    container && find(container, (node) => element(node, "h1")),
    "Keep the page heading inside a labeled written-content-container",
  );
}

test("the not-found page uses the written content container and a heading", () => {
  // app/not-found.tsx sits outside app/main/, so the loop above skips it.
  // Reuse just the layout check here.
  checkContentContainer(readSource(path.join(app, "not-found.tsx")));
});

// Shared component filenames

test("shared component filenames use PascalCase", () => {
  // Only check shared components. Next.js has its own names like page.tsx
  // in app/. The pattern requires a capital first letter, then letters or
  // digits before ".tsx". For example, AboutMe.tsx passes and about-me.tsx
  // fails. Collect every mismatch so the failure lists all files to rename.
  const files = fs.readdirSync(path.join(root, "src", "components"));
  const invalid = files.filter(
    (file) => file.endsWith(".tsx") && !/^[A-Z][A-Za-z0-9]*\.tsx$/.test(file),
  );
  assert.deepEqual(
    invalid,
    [],
    "Name shared React component files in PascalCase",
  );
});

// Checking the artwork test itself

test("artwork checks catch incorrect metadata and wrapped captions", () => {
  // An image-only page is valid. Even if every real artwork drops its
  // caption, we still want to know that our check catches broken spacing.
  // Build a tiny example page in memory and run the same check as above.
  // "fixture.tsx" is just a name for that example. Nothing is written to disk.
  //
  // Calling `check()` uses all three defaults. Passing one option changes
  // just that part of the example. For instance, `check({ data: "other" })`
  // makes the loader receive `{...other}` while the metadata still uses `art`.
  function check({
    data = "art",
    artContent = true,
    caption = "<Caption />",
  } = {}) {
    const source = ts.createSourceFile(
      "fixture.tsx",
      `
        import Loader from "@/src/components/WrittenContentLoader";
        import Group from "@/src/components/WrittenContentParagraphGroup";
        import Caption from "@/src/components/WrittenContentParagraphElement";
        import { createContentMetadata } from "@/src/utils/content-metadata";
        const art = { artContent: ${artContent} };
        export const metadata = createContentMetadata(art, "/art/example/");
        export default function Page() {
          return <Loader {...${data}}><Group>${caption}</Group></Loader>;
        }
      `,
      ts.ScriptTarget.Latest,
      true,
    );
    checkContentPage(source, "art", "/art/example");
  }

  // First prove that the example works as written. Then introduce one
  // mistake at a time. `assert.throws` passes only if the check rejects the
  // example AND its error matches the pattern between the slashes. A failure
  // for an unrelated reason would tell us nothing about the rule we changed.
  check();
  assert.throws(() => check({ data: "other" }), /same metadata object/);
  assert.throws(() => check({ artContent: false }), /artContent: true/);
  assert.throws(
    () => check({ caption: "<div><Caption /></div>" }),
    /directly inside/,
  );
});
