import { dirname } from "path";
import { fileURLToPath } from "url";
import { FlatCompat } from "@eslint/eslintrc";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const compat = new FlatCompat({
  baseDirectory: __dirname,
});

// Explain what can go wrong and how to fix it where the developer sees the
// warning. When a selector can't tell whether a safeguard exists, ask them to check.
const customRulePrefix = "[Custom eslint.config.mjs rule] ";
const browserGuardException =
  "If this code already runs only in the browser, use `eslint-disable-next-line no-restricted-syntax` and explain where that is guaranteed.";

// Shared rules that apply to all files
const commonRestrictedSyntaxRules = [
  {
    selector: "BinaryExpression[operator='instanceof']",
    message:
      customRulePrefix +
      "Avoid `instanceof`. During local Next.js development, Hot Module Replacement (HMR) can replace a class, causing `instanceof` to return `false` for objects created before the reload. " +
      "Use duck typing by checking for the property or method you need. For example, use `typeof sprite?.play === 'function'` before calling `sprite.play()`.",
  },
  {
    selector: "JSXAttribute[name.name='dangerouslySetInnerHTML']",
    message:
      customRulePrefix +
      "`dangerouslySetInnerHTML` bypasses React's escaping and can expose users to cross-site scripting. Render plain text as `{text}`. " +
      "For dynamic HTML, use `sanitizeHtml()` from `@/src/utils/sanitize` instead of calling `DOMPurify.sanitize()` directly. " +
      "Sanitize and insert the HTML only in the browser, after mount. Next.js can prerender `'use client'` components on the server, where `sanitizeHtml()` returns the input unchanged. " +
      "If the HTML was sanitized upstream or the content is a trusted static script, use `eslint-disable-next-line no-restricted-syntax` and explain why this specific use is safe.",
  },
  {
    selector:
      "JSXElement[children.length=0][closingElement][openingElement.name.name!=br]",
    message:
      customRulePrefix +
      "This JSX element has no children. Use a self-closing tag like `<Panel />` so readers can see at a glance that the element is empty.",
  },
  {
    selector:
      "JSXElement[children.length=1][closingElement] > JSXText[value=/^\\s*$/]",
    message:
      customRulePrefix +
      "This JSX element contains only whitespace. Keep the same tag and make the spacing explicit. For example, use `<Panel />` for an empty panel or `<Panel>{' '}</Panel>` for a panel containing one space.",
  },
  {
    selector:
      "CallExpression[callee.object.name='localStorage'][callee.property.name=/^(getItem|setItem|removeItem|clear)$/]",
    message:
      customRulePrefix +
      "`localStorage` is unavailable during server rendering (SSR). Move this call into `useEffect` or guard the function before accessing storage, for example with `if (typeof window === 'undefined') return;`. " +
      "For game data, prefer the game's data store. See `src/games/cowpoke/game-data-store.ts` for an example of how to load saved settings with `getLocalStorage()`. " +
      browserGuardException,
  },
  {
    selector: "MethodDefinition[kind='constructor']",
    message:
      customRulePrefix +
      "Next.js can run constructors during the static build. If this class needs browser APIs, create it on the client or guard browser setup at the start of the constructor. For example, use `if (typeof window === 'undefined') return;`. " +
      "In a subclass, call `super()` before returning early. If the constructor is safe on the server, use `eslint-disable-next-line no-restricted-syntax` and explain why.",
  },
  {
    selector: "MemberExpression[object.name='window']",
    message:
      customRulePrefix +
      "Next.js prerenders this static site during the build. Even `'use client'` components can run on the server, where `window` is `undefined`. " +
      "Access `window` in `useEffect` or an event handler, or guard the function before accessing it. For example, use `if (typeof window === 'undefined') return;` in a function that can return early. " +
      browserGuardException,
  },
  {
    selector:
      "ExpressionStatement > CallExpression[callee.type='MemberExpression'][callee.object.name=/Store$/][callee.property.name=/^set[A-Z]/]",
    message:
      customRulePrefix +
      "Assign the store setter's return value to the local property. Otherwise the next line can read a stale value while the local copy waits for a subscriber update. " +
      "For example, when updating a score, replace `gameDataStore.setScore(newScore)` with `this.score = gameDataStore.setScore(newScore)`. " +
      "If no local copy needs updating, use `eslint-disable-next-line no-restricted-syntax` and explain why.",
  },
];

// TS-specific rule for all .ts files
const tsRestrictedSyntaxRules = [];

// TSX-specific rule for all .tsx files (including app directory)
const tsxRestrictedSyntaxRules = [
  // Use <button> for actions so the browser handles Tab, Enter, and Space
  // for us. With <div role="button">, we'd have to add each behavior by hand.
  // Check lowercase tags here. A name like <SaveButton> doesn't tell us what
  // HTML it renders. Skip <button> and <input> because both can be buttons.
  {
    selector:
      'JSXOpeningElement[name.name=/^[a-z]/]:not([name.name="button"]):not([name.name="input"]) > JSXAttribute[name.name="role"][value.value="button"]',
    message:
      customRulePrefix +
      'Use a native button for actions, for example `<button type="button" onClick={save}>Save</button>`. ' +
      'Adding `role="button"` changes what screen readers announce but does not add keyboard focus or activation with Enter and Space.',
  },
  // Put aria-label="Close" on the X button itself. If we put it on a div
  // around the button, someone tabbing to the button may hear only "X".
  // A div or span can have its own role, such as role="group" for a set
  // of controls. In that case the label can name the whole group.
  {
    selector:
      'JSXOpeningElement[name.name=/^(div|span)$/]:not(:has(> JSXAttribute[name.name="role"])) > JSXAttribute[name.name=/^aria-label(ledby)?$/]',
    message:
      customRulePrefix +
      "Plain `<div>` and `<span>` elements are layout wrappers that can't take an accessible name. " +
      'Use the visible text of a link or button, or label the control itself. For example, put `aria-label="Close"` on an icon-only button. ' +
      "If the controls need a shared name, see `src/components/ComicContentLoader.tsx` for an example of a labeled group.",
  },
  // Use onClick for ordinary buttons so people can change their mind by
  // dragging away before release. onPointerDown runs as soon as they press.
  // Warn even when both handlers are present because a single tap can run
  // the action twice. GameIconButton handles this for time-sensitive actions.
  {
    selector:
      'JSXOpeningElement[name.name="button"] > JSXAttribute[name.name="onPointerDown"]',
    message:
      customRulePrefix +
      "Use `onClick` by default, for example `<button onClick={save}>Save</button>`. It supports Enter and Space and lets users cancel by dragging away before release. " +
      "Calling the same action from both `onPointerDown` and `onClick` can run it twice. " +
      'When timing matters, such as stopping a moving slider, use `<GameIconButton instant onClick={selectRock} icon={rockIcon} ariaLabel="Select Rock" />`. ' +
      "If a custom control needs `onPointerDown`, such as holding Backspace on a virtual keyboard, preserve keyboard activation and explain why in an `eslint-disable-next-line no-restricted-syntax` comment above the handler.",
  },
  {
    selector: "ExpressionStatement > CallExpression[callee.name='setTimeout']",
    message:
      customRulePrefix +
      "This `setTimeout` discards the timer ID, so its callback can still run after the component unmounts. Save the ID in a variable or ref. For example, pair `const id = setTimeout(update, 500);` with `clearTimeout(id);` during cleanup. " +
      "See `src/games/game-template/components/UiOverlay.tsx` for an example of how to cancel a pending timer. If cleanup is already handled, explain how in an `eslint-disable-next-line no-restricted-syntax` comment.",
  },
  {
    selector:
      'JSXOpeningElement[name.name="input"]:has(JSXAttribute[name.name="type"][value.value="text"])',
    message:
      customRulePrefix +
      "Check that submitting this input dismisses the mobile keyboard so it doesn't cover the results. See `src/components/ContentSearchBar.tsx` for an example of how to handle Enter in `onKeyDown` and call `blur()` on mobile. " +
      "This check flags every text input. If the input or form already handles submission, use `eslint-disable-next-line no-restricted-syntax` and explain how it dismisses the keyboard.",
  },
];

// TSX-specific rule for all .tsx files NOT IN APP DIRECTORY
const tsxRestrictedSyntaxRulesNotAppDir = [
  // Components that use React hooks, event handlers, or browser APIs may
  // need "use client" at the top of the file. However, if a parent component
  // already declares "use client", its imports inherit that behavior.
  // ESLint cannot determine how this component is imported, so this rule
  // reminds us to check whether the directive is actually needed.
  {
    selector:
      "Program:not(:has(ExpressionStatement:first-child > Literal[value='use client']))",
    message:
      customRulePrefix +
      "This check applies to `.tsx` files outside `app/`. Prefer Server Components for purely presentational markup. " +
      "If this file needs client hooks, event handlers, or browser APIs and has no parent client boundary, add `'use client'` above the imports. " +
      "If no directive is needed, explain why on line 1, for example with `// eslint-disable-line no-restricted-syntax -- Only renders markup`. This keeps checks active on later lines.",
  },
];

const sanitizerRestrictedImport = {
  name: "dompurify",
  allowTypeImports: true,
  message:
    customRulePrefix +
    "Import `sanitizeHtml` from `@/src/utils/sanitize` instead of `DOMPurify` directly. The helper checks for a browser and preserves link attributes such as `target` and `rel`. It returns the input unchanged on the server, so never use it to make untrusted HTML safe there.",
};

// The two interaction rules below use this list to catch elements acting
// like buttons. Checking onClick alone would miss a div that saves as soon
// as a finger touches it (onTouchStart) or lifts off it (onTouchEnd).
// We leave out hover and focus so a preview can appear without a click.
const activationHandlers = {
  handlers: [
    "onClick",
    "onDoubleClick",
    "onPointerDown",
    "onPointerUp",
    "onMouseDown",
    "onMouseUp",
    "onTouchStart",
    "onTouchEnd",
  ],
};

const eslintConfig = [
  ...compat.extends("next/core-web-vitals", "next/typescript"),
  // Use the same rules for declaring variables in JavaScript and TypeScript.
  // Next.js already checks our TypeScript files. Include .mjs here so our
  // architecture tests follow the same rules as the code they check.
  {
    files: ["{app,src,tests}/**/*.{js,jsx,mjs,cjs}"],
    rules: {
      // A variable declared with var inside an if block is still available
      // after the closing brace. Use let or const to keep it inside the block.
      "no-var": "error",
      // Use const if we never reassign the variable. For example, const
      // still lets us add to an array with items.push(item), but it catches
      // an accidental replacement like items = [].
      "prefer-const": "error",
    },
  },
  // Accessibility checks for React components
  // Screen readers use the HTML tag, its role, and attributes starting
  // with "aria-" to describe a control. ESLint checks those details here.
  // We still need to try the control to see whether pressing a key works.
  {
    files: ["**/*.tsx"],
    rules: {
      // Check the spelling of aria-* attributes. A typo like aria-labl
      // can leave an icon button without a name for screen readers.
      "jsx-a11y/aria-props": "error",
      // Check the value too. For a Mute button, aria-pressed="true" tells
      // a screen reader that mute is on. "yes" isn't a recognized value.
      "jsx-a11y/aria-proptypes": "error",
      // A role tells a screen reader what kind of control to announce.
      // Catch mistakes like role="buton" before someone has to guess
      // what the control does.
      "jsx-a11y/aria-role": "error",

      // Use a button for a clickable icon. Putting onClick on a plain
      // div or span leaves it out of the Tab order, so someone using
      // a keyboard can skip right past it.
      "jsx-a11y/no-static-element-interactions": ["error", activationHandlers],
      // A heading already helps readers navigate the page. If clicking
      // the title expands a section, put a button inside the heading so
      // readers can both find the heading and operate the button.
      "jsx-a11y/no-noninteractive-element-interactions": [
        "error",
        activationHandlers,
      ],

      // A native checkbox reports its checked state automatically.
      // If we build our own with role="checkbox", require aria-checked
      // so the reader can tell whether the box is checked.
      "jsx-a11y/role-has-required-aria-props": "error",
      // Make sure the state belongs to the element that reports it.
      // For example, put aria-pressed on the Mute button. Putting it
      // on a nearby heading won't tell someone if the button is pressed.
      "jsx-a11y/role-supports-aria-props": "error",

      // Arrange controls in the order people should reach them with Tab.
      // Giving a footer link tabIndex={1} would send readers to the bottom
      // of the page before they reach the first regular link in the header.
      "jsx-a11y/tabindex-no-positive": "error",
    },
  },
  // Apply TS-specific rules to all .ts files
  {
    files: ["**/*.{js,ts}"],
    rules: {
      "no-restricted-syntax": [
        "warn",
        ...commonRestrictedSyntaxRules,
        ...tsRestrictedSyntaxRules,
      ],
    },
  },
  // Apply TSX-specific rules to all .tsx files (excluding app directory)
  {
    files: ["**/*.tsx"],
    ignores: ["**/app/**"],
    rules: {
      "no-restricted-syntax": [
        "warn",
        ...commonRestrictedSyntaxRules,
        ...tsxRestrictedSyntaxRules,
        ...tsxRestrictedSyntaxRulesNotAppDir,
      ],
    },
  },
  // Apply TSX-specific rules to app directory
  {
    files: ["**/app/**/*.tsx"],
    rules: {
      "no-restricted-syntax": [
        "warn",
        ...commonRestrictedSyntaxRules,
        ...tsxRestrictedSyntaxRules,
      ],
    },
  },
  // Restrict DOMPurify imports to the shared sanitizer
  {
    files: ["app/**/*.{js,jsx,ts,tsx}", "src/**/*.{js,jsx,ts,tsx}"],
    ignores: ["src/utils/sanitize.ts"],
    rules: {
      "no-restricted-imports": [
        "error",
        { paths: [sanitizerRestrictedImport] },
      ],
    },
  },
  // Apply additional Phaser import restrictions to game entry points
  {
    files: ["src/games/*/components/GameComponent.tsx"],
    rules: {
      // Flat-config rule options replace rather than merge earlier options, so
      // repeat the sanitizer restriction alongside the game-specific rule.
      "no-restricted-imports": [
        "error",
        {
          paths: [
            sanitizerRestrictedImport,
            {
              name: "phaser",
              allowTypeImports: true,
              message:
                customRulePrefix +
                "A static Phaser import can load browser-only code during the Next.js build. Call `startPhaserGame` from `@/src/utils/phaser-loading` inside `useLayoutEffect` and return its cleanup function. If you only need types, use a type-only import such as `import type Phaser from 'phaser';`.",
            },
          ],
        },
      ],
    },
  },
];

export default eslintConfig;
