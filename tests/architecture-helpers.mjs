import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import ts from "typescript";

// How to read the architecture tests
//
// The test files ask questions about the code we wrote. For example, does
// The Moon pass its own title to ResumeScrollProgress? We can answer that
// by reading app/writing/the-moon/page.tsx without opening a browser.
//
// TypeScript breaks the file into a tree of smaller pieces called nodes.
// This is the abstract syntax tree (AST). Here's part of that tree for
// `<ResumeScrollProgress pageName={storyMetadata.title} threshold={200} />`.
//
//   JSX element  <ResumeScrollProgress ... />
//     attribute  pageName={storyMetadata.title}
//       expression  {storyMetadata.title}
//         property access  storyMetadata.title
//           identifier  storyMetadata
//           identifier  title
//
// A check like `ts.isIdentifier(node)` asks what kind of piece we have.
// Once we know it's a name, `node.text` tells us which name. We can check
// that the code says `storyMetadata.title` without evaluating it to "The Moon".

// Finding the source files

// Start in this helper's directory (tests/) and go up one level. That gives
// us the repository root even when someone runs a test from another folder.
export const root = path.resolve(
  path.dirname(fileURLToPath(import.meta.url)),
  "..",
);

export function directories(dir) {
  // For example, app/art/ contains both "strange-love" and "README.md".
  // Only the folder represents a page. Sorting makes two directory listings
  // comparable even if the file system returns them in different orders.
  return fs
    .readdirSync(dir, { withFileTypes: true })
    .filter((entry) => entry.isDirectory())
    .map((entry) => entry.name)
    .sort();
}

export function readSource(filePath) {
  // The result is the root node for one file. Its `statements` are the
  // top-level imports, declarations, etc. The final `true` keeps a link from
  // each node back to its parent, so we can also walk UP from a paragraph
  // to see whether it sits directly inside a paragraph group.
  return ts.createSourceFile(
    filePath,
    fs.readFileSync(filePath, "utf8"),
    ts.ScriptTarget.Latest,
    true,
  );
}

// Searching the tree

// Read `find(loader, predicate)` as "starting at the loader, find the first
// node for which this question has a yes answer." For example, the question
// might be "is this a paragraph?" The result is the matching node itself.
export function find(node, predicate) {
  if (predicate(node)) return node;
  // forEachChild visits only the next level down. Calling find again for
  // each child lets us reach a paragraph inside a group inside the loader.
  // The first match travels back up through the calls. If no branch matches,
  // the result is undefined, so `assert.ok(find(...))` would fail.
  return ts.forEachChild(node, (child) => find(child, predicate));
}

// Reading a string from JSX or a data file

// The initializer is the value written after `=` in a prop or after `:` in
// an object field. For example, `id="phaser-game"` and `id={"phaser-game"}`
// should both give us the text "phaser-game". Peel off the JSX braces first.
export function staticString(initializer) {
  const value =
    initializer && ts.isJsxExpression(initializer)
      ? initializer.expression
      : initializer;
  // Plain quotes and backticks without substitutions give us the full text.
  // For `id={someVariable}` we'd need to look up a value, so return undefined.
  return value &&
    (ts.isStringLiteral(value) || ts.isNoSubstitutionTemplateLiteral(value))
    ? value.text
    : undefined;
}

// Following an import to the JSX or function call that uses it

export function importedName(source, moduleName, exportName = "default") {
  // Start with the module path. Two files can export a component with the
  // same name. Skip imports like `import type` because they disappear when
  // TypeScript produces the JavaScript that actually runs.
  for (const statement of source.statements) {
    if (
      !ts.isImportDeclaration(statement) ||
      statement.moduleSpecifier.text !== moduleName ||
      !statement.importClause ||
      statement.importClause.isTypeOnly
    )
      continue;

    // A default import such as `import Loader from "..."` gives us "Loader".
    const clause = statement.importClause;
    if (exportName === "default" && clause.name) return clause.name.text;
    if (clause.namedBindings && ts.isNamedImports(clause.namedBindings)) {
      // For `import { metadata as rootMetadata } from "@/app/layout"`,
      // `propertyName` is "metadata" and `name` is "rootMetadata". Look up
      // the exported name, then return the name we'll see in this file.
      // Without an alias, `name` does both jobs.
      const imported = clause.namedBindings.elements.find(
        (element) =>
          !element.isTypeOnly &&
          (element.propertyName || element.name).text === exportName,
      );
      if (imported) return imported.name.text;
    }
  }
}

export function element(node, name) {
  // TypeScript represents `<Loader>...</Loader>` as a whole element with an
  // opening tag. For `<Loader />` the node itself holds the tag name.
  // Matching the whole element lets us search its contents later.
  if (!ts.isJsxElement(node) && !ts.isJsxSelfClosingElement(node)) return false;
  const { tagName } = ts.isJsxElement(node) ? node.openingElement : node;
  return ts.isIdentifier(tagName) && tagName.text === name;
}

export function component(source, moduleName, exportName = "default") {
  // These two assertions point to different fixes. An "Import" failure
  // means we couldn't find the expected import path and export. A "Render"
  // failure means the import exists but we couldn't find its tag in the JSX.
  // Return the tag's node so the caller can inspect props and nesting.
  const name = importedName(source, moduleName, exportName);
  assert.ok(name, `Import ${exportName} from ${moduleName}`);
  const node = find(source, (item) => element(item, name));
  assert.ok(node, `Render ${name} from ${moduleName}`);
  return node;
}
