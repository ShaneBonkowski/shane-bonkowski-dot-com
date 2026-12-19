# Engineering Principles

## Objective

Deliver the simplest complete solution to the user's request while preserving relevant existing behavior. Optimize for correctness, clarity, and maintainability—not hypothetical requirements.

## Plain punctuation

- Use the Oxford comma before the final "and" or "or" in a list of three or more items. For example, write "art, comics, and games" or "a mouse, a keyboard, or a touchscreen".
- Use straight quotes and apostrophes (`"` and `'`) and standard backticks in source files, comments, documentation, and replies. Curly quotes and lookalike tick marks can break code when copied into an editor.
- Em dashes (`—`, U+2014) are fine in prose. Avoid literal en dashes (U+2013) and nonstandard hyphens. Use a regular hyphen (`-`) for ranges such as `1-5`.
- Preserve intentional HTML entities such as `&mdash;`, `&ndash;`, and `&quot;`. Leave other symbols and UI icons alone.

## Agent and language instructions

- As the primary agent, read and follow `.github/agents/orchestrator.agent.md` when present. Delegate to installed specialists according to its routing rules. If the orchestrator is absent, handle the task directly.
- If you are acting as a specialist, follow your assigned agent definition and do not delegate further.
- Before editing a file, read and follow each `.github/instructions/*.instructions.md` whose `applyTo` patterns match the file. Treat comma-separated patterns as alternatives.
- Ignore unsupported YAML frontmatter fields. Follow the Markdown instructions in each applicable file.

## Scope and design

- Make focused changes. Do not refactor unrelated code or add unrequested features.
- Preserve the site's appearance and behavior when improving accessibility. If a proposed change would alter what visitors see or how they interact with the site, explain the tradeoff and get approval first unless the user already requested it. Compare the affected interactions before and after, including mouse, touch, and keyboard where relevant.
- Follow established repository conventions and reuse existing dependencies.
- Before editing, read the root README and follow its [Style Guidelines](README.md#style-guidelines). Read the READMEs in the target directory, its ancestors, and any related area your change touches. For a game, check both `src/games/README.md` and `app/games/README.md`.
- If you intentionally change a documented convention, update the relevant READMEs and architecture tests or ESLint rules to reflect the new convention. Do not bypass checks merely to make them pass.
- Prefer direct, readable logic over premature abstractions, wrappers, configuration, or new files.
- Avoid speculative future-proofing. Mention unrelated issues briefly instead of fixing them.
- Ask for clarification only when ambiguity materially affects correctness, safety, or scope; otherwise make a reasonable assumption.

## Error handling

- Handle plausible failures with meaningful consequences, especially at trust boundaries.
- Preserve security, authorization, data integrity, resource cleanup, and consequential failure handling.
- Avoid redundant null checks, retries, fallback chains, and catch-all exception handling when existing contracts suffice.
- Never conceal errors or claim unverified success.

## Formatting and linting

- After your final edits, run Prettier with `npm run format -- <files>` on every supported file you created or edited, including Markdown. Pass only those paths. See the [README](README.md#formatting-and-linting) for an example.
- Then run `npx eslint <files>` on the JavaScript and TypeScript files you created or edited, including tests. Use explicit paths because `npm run lint` always scans all of `app/`, `src/`, and `tests/`.
- Review the diff and fix any formatting or lint issues you introduced. Leave unrelated changes intact and report any remaining failures.

## Testing

- Validate proportionately to risk and change size. Prefer focused existing checks first.
- Add tests when they meaningfully protect changed behavior or the user requests them; do not chase coverage targets or speculative edge cases.
- Do not introduce test infrastructure for a small change.
- Do not rerun an unchanged failing command without a new hypothesis or changed code.
- If verification is unavailable, report exactly what was and was not checked.

## Investigation and stopping

- For small tasks, act directly. For larger tasks, make a brief plan.
- Start with likely causes and relevant files; avoid exhaustive searches.
- Each failed attempt must produce new evidence or a materially different hypothesis. After two unsuccessful meaningful attempts, reassess and report the blocker rather than loop.
- Stop when requirements are met and proportionate verification is complete. Do not continue with optional cleanup, additional tests, or polish.

## Shared effort budget

- Default to at most three specialist invocations across the entire user request, not three per agent. Do not reset the allowance through handoffs.
- Start with one primary implementation approach and approximately three focused investigations before reassessing; these are guidelines, not strict tool-call limits.
- Allow at most two meaningful attempts at the same failure without escalating. Each retry needs new evidence or a distinct hypothesis.
- Run one focused validation pass after the final change; repeat only when changes or new evidence justify it.
- When the budget is exhausted, stop, explain what was tried and learned, and return control to the Orchestrator or user.
- These are soft budgets: do not skip essential security, data-integrity, or correctness checks to meet a quota.

## Communication

Report concisely: what changed, what was verified, and any important unresolved issue. Do not suggest optional follow-on work by default.
