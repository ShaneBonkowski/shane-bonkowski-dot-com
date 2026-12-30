import assert from "node:assert/strict";
import path from "node:path";
import test from "node:test";
import ts from "typescript";
import {
  component,
  directories,
  find,
  importedName,
  readSource,
  root,
  staticString,
} from "./architecture-helpers.mjs";

// How to follow one game through these tests
//
// Start at the test named "game source and route directories correspond"
// below. Then follow one pass through the loop with `game = "game-template"`.
// Each step answers a question about a different part of the same game.
//
//   1. Do app/games/ and src/games/ both have a game-template/ folder?
//   2. Does its page.tsx import and render that game's GameComponent?
//   3. Does GameComponent.tsx give Phaser a place to draw, start the right
//      scene, and give React a way to stop the game when the player leaves?
//
// The helper below handles the last part of step 3. The test at the end
// tries a few tiny examples to make sure the helper recognizes the difference
// between returning a cleanup function and accidentally losing it.

const gameSourceDir = path.join(root, "src", "games");
const gamePageDir = path.join(root, "app", "games");

// How React gets the cleanup function
//
// Here is the important part of the template's GameComponent.tsx.
//
//   useLayoutEffect(() => {
//     return startPhaserGame(
//       () => import("@/src/games/game-template/scenes/main-game-scene"),
//     );
//   }, []);
//
// There are two arrows here. The outer function runs when React starts the
// effect. The inner one lets Phaser load the scene in the browser. The call
// to `startPhaserGame` gives back a function that stops the game. Returning
// it from the OUTER function lets React call it when the component goes away.
function returnsGameCleanup(callback, startGame, game) {
  // `callback` is the first argument of useLayoutEffect. We need its body here,
  // so we recognize inline arrow functions and `function () { ... }`.
  if (!ts.isArrowFunction(callback) && !ts.isFunctionExpression(callback)) {
    return false;
  }

  function isGameStart(node) {
    // Start with the expression being returned. In the example above,
    // `node` is the whole call and `node.expression` is just its name.
    // `startGame` holds the local name of the imported startPhaserGame helper.
    return (
      ts.isCallExpression(node) &&
      ts.isIdentifier(node.expression) &&
      node.expression.text === startGame &&
      // Now look INSIDE that call for `import("...")`. The first argument
      // is the path. Checking its game folder catches a common copy mistake
      // where a new game still launches the template's scene.
      find(
        node,
        (scene) =>
          ts.isCallExpression(scene) &&
          scene.expression.kind === ts.SyntaxKind.ImportKeyword &&
          scene.arguments[0] &&
          ts.isStringLiteral(scene.arguments[0]) &&
          scene.arguments[0].text.startsWith(`@/src/games/${game}/scenes/`),
      )
    );
  }

  function hasReturn(node) {
    // Start at the effect's opening brace. We can walk into an `if` block
    // because a return there still exits the effect. Stop at another function
    // because any return inside it belongs to that function instead.
    if (ts.isFunctionLike(node)) return false;
    if (ts.isReturnStatement(node)) {
      // The template also has an early `return` when there is no browser.
      // It has no expression, so keep looking for the return that starts Phaser.
      return node.expression && isGameStart(node.expression);
    }
    return ts.forEachChild(node, hasReturn) || false;
  }

  // Braces change where the return appears in the tree.
  //   `() => { return startPhaserGame(...); }`  Search the block for a return.
  //   `() => startPhaserGame(...)`              The body is already the call.
  // Finding one valid return doesn't prove every path through the effect runs it.
  return ts.isBlock(callback.body)
    ? hasReturn(callback.body)
    : isGameStart(callback.body);
}

// Step 1. Match the game folders

test("game source and route directories correspond", () => {
  // Each source game needs a route and each game route needs its own source.
  // The template is included because it is also a working example route.
  const games = directories(gameSourceDir);
  // Two empty lists would also compare equal. Catch that case before the
  // loop below quietly registers zero game tests.
  assert.ok(games.length > 0, "Expected at least one game source directory");
  assert.deepEqual(
    directories(gamePageDir),
    games,
    "Each game source directory should have a matching app/games route",
  );
});

// Steps 2 and 3. Register two tests for every game folder
//
// A new folder automatically gets both checks. The name before the colon in
// a failing test tells you which game's files to open.
for (const game of directories(gameSourceDir)) {
  test(`${game}: route renders its own game entry point`, () => {
    // Follow the import from app/games/<game>/page.tsx into src/games/.
    // Merely finding a tag called `<GameComponent />` would let a page pass
    // even if it imported another game's component under that name.
    const page = readSource(path.join(gamePageDir, game, "page.tsx"));
    component(page, `@/src/games/${game}/components/GameComponent`);
  });

  test(`${game}: entry point uses shared game structure`, () => {
    const entry = readSource(
      path.join(gameSourceDir, game, "components", "GameComponent.tsx"),
    );

    // Every game needs instructions and a loading screen. Overlays and
    // settings vary by game, so they are left out of this shared check.
    for (const name of ["GameInfoContainer", "GameLoadingScreen"]) {
      component(entry, `@/src/components/${name}`);
    }

    // In src/utils/phaser-loading.ts the Phaser config says
    // `parent: "phaser-game"`. Look for the matching `id="phaser-game"`
    // in the JSX so Phaser has somewhere to attach its canvas.
    const hasCanvasParent = find(
      entry,
      (node) =>
        ts.isJsxAttribute(node) &&
        node.name.text === "id" &&
        staticString(node.initializer) === "phaser-game",
    );
    assert.ok(hasCanvasParent, "Provide the phaser-game canvas parent");

    // Find the spellings to look for in this file. For example, after
    // `import { useLayoutEffect as effect } from "react"` we'd look for `effect(...)`.
    const startGame = importedName(
      entry,
      "@/src/utils/phaser-loading",
      "startPhaserGame",
    );
    const useLayoutEffect = importedName(entry, "react", "useLayoutEffect");
    assert.ok(startGame, "Import the shared startPhaserGame helper");
    assert.ok(
      useLayoutEffect,
      "Use useLayoutEffect so the game background is removed before the next page is painted",
    );

    // A component may have several effects. We need one that starts this
    // game's scene and returns its cleanup. In `useLayoutEffect(callback, [])`,
    // `node.arguments[0]` is the callback we pass to the helper above.
    const hasLifecycle = find(
      entry,
      (node) =>
        ts.isCallExpression(node) &&
        ts.isIdentifier(node.expression) &&
        node.expression.text === useLayoutEffect &&
        node.arguments[0] &&
        returnsGameCleanup(node.arguments[0], startGame, game),
    );
    assert.ok(
      hasLifecycle,
      "Return startPhaserGame with a game-specific scene import from useLayoutEffect",
    );
  });
}

// Checking the cleanup helper itself

test("game lifecycle check distinguishes effect cleanup from nested returns", () => {
  // All three examples use the same scene. Only the way the effect returns
  // changes. "fixture.tsx" is a label for the sample code held in memory.
  const scene = '() => import("@/src/games/example/scenes/main-game-scene")';
  const effect = (body) => {
    const source = ts.createSourceFile(
      "fixture.tsx",
      `useLayoutEffect(${body}, []);`,
      ts.ScriptTarget.Latest,
      true,
      ts.ScriptKind.TSX,
    );
    // The first statement is `useLayoutEffect(..., []);`. Its expression is the
    // call, and the first argument is the arrow function we want to inspect.
    return source.statements[0].expression.arguments[0];
  };

  // Pass. The effect explicitly returns the cleanup function.
  assert.ok(
    returnsGameCleanup(
      effect(`() => { return startPhaserGame(${scene}); }`),
      "startPhaserGame",
      "example",
    ),
  );
  // Pass. Without braces the arrow function returns the call automatically.
  assert.ok(
    returnsGameCleanup(
      effect(`() => startPhaserGame(${scene})`),
      "startPhaserGame",
      "example",
    ),
  );
  // The `!` is intentional. Only `later` returns a cleanup function here.
  // The effect itself returns nothing, so the test passes if we reject it.
  assert.ok(
    !returnsGameCleanup(
      effect(
        `() => { const later = () => { return startPhaserGame(${scene}); }; }`,
      ),
      "startPhaserGame",
      "example",
    ),
  );
});
