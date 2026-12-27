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
- Prefer native HTML and visible labels. Follow the [component guide](src/components/README.md#accessible-names-and-states) when deciding whether to add ARIA.
- Preserve the site's appearance and behavior when improving accessibility. If a proposed change would alter what visitors see or how they interact with the site, explain the tradeoff and get approval first unless the user already requested it. Compare the affected interactions before and after, including mouse, touch, and keyboard where relevant.
- Follow established repository conventions and reuse existing dependencies.
- Before editing, read the root README and follow its [Style Guidelines](README.md#style-guidelines). Read the READMEs in the target directory, its ancestors, and any related area your change touches. For a game, check both `src/games/README.md` and `app/games/README.md`.
- Prefer direct, readable logic over premature abstractions, wrappers, configuration, or new files.
- Avoid speculative future-proofing. Mention unrelated issues briefly instead of fixing them.
- Ask for clarification only when ambiguity materially affects correctness, safety, or scope; otherwise make a reasonable assumption.

## Documenting conventions

- Before simplifying code, check why it works the way it does. Follow the README's [readability guidance](README.md#readability) and [API documentation guidance](README.md#documenting-shared-code) when updating the definitions you touch.
- When the user expresses a lasting preference, record it in the most relevant place. Use agent instructions for how agents should work, the nearest README for guidance that needs explanation, and ESLint or an architecture test for conventions that can be checked reliably. Keep one-time requests scoped to the task.
- Check existing guidance first. Update it where possible and link to the relevant README from agent instructions when more detail would help.
- Let ESLint or an architecture test cover simple rules when the failure message explains why the rule matters and how to fix it. Keep documentation and checks in sync. Never bypass checks just to make them pass.
- Repeat a step or warning when it helps someone follow a guide from start to finish. Link to background details that belong in another guide.

## Error handling

- Handle plausible failures with meaningful consequences, especially at trust boundaries.
- Give users clear error messages and keep sensitive data out of client code and logs.
- Preserve security, authorization, data integrity, resource cleanup, and consequential failure handling.
- Avoid redundant null checks, retries, fallback chains, and catch-all exception handling when existing contracts suffice.
- Never conceal errors or claim unverified success.

## Formatting and linting

- After your final edits, follow [Formatting and linting](README.md#formatting-and-linting). Run Prettier on every supported file you changed, including Markdown, then ESLint on changed JavaScript and TypeScript files, including tests. Pass only those paths.
- Review the diff and fix any formatting or lint issues you introduced. Leave unrelated changes intact and report any remaining failures.

## Testing

- Validate proportionately to risk and change size. Prefer focused existing checks first.
- Add tests when they meaningfully protect changed behavior or the user requests them; do not chase coverage targets or speculative edge cases.
- Do not introduce test infrastructure for a small change.
- If verification is unavailable, report exactly what was and was not checked.

## Shared effort budget

- Handle small tasks directly. For larger tasks, make a brief plan. Start with the likely cause and reassess after about three focused investigations.
- Use at most three specialist invocations across the entire request by default. Carry the remaining budget and prior findings through each handoff.
- Retry a failure only with new evidence, a different hypothesis, or changed code. After two meaningful failed attempts, stop and report what you tried, what you learned, and what is blocked.
- Run one focused validation pass after the final change. Repeat only if changes or new evidence justify it. Stop once the request is complete and verified.
- These are guidelines. Explain any exception, and never skip essential security, data integrity, or correctness checks to meet a quota.

## Communication

Report concisely: what changed, what was verified, and any important unresolved issue. Do not suggest optional follow-on work by default.
