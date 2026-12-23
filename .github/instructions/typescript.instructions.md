---
name: TypeScript conventions
applyTo: "**/*.ts,**/*.tsx"
---

# TypeScript conventions

Follow [AGENTS.md](../../AGENTS.md) and the [style guidelines](../../README.md#style-guidelines). Use the project's TypeScript version and module conventions.

- Prefer straightforward types and inferred local types when readable; avoid unnecessary generics or type-level machinery.
- Preserve strictness and existing public interfaces. Avoid unsafe casts that hide a mismatch between a value and its declared type.
- Keep state and effects minimal; do not introduce global state or abstractions for isolated behavior.
- Validate untrusted data at actual boundaries, not repeatedly inside already-typed internal code.
- Clean up subscriptions, timers, and event listeners when an effect reruns or its component unmounts. Use memoization when a costly computation or a stable reference warrants it.

## Documentation

- Follow the [shared code guidance](../../README.md#documenting-shared-code) for changes to types, interfaces, components, and hooks. Match nearby JSDoc or TSDoc conventions for exported APIs.
- Document behavior the signature leaves implicit, such as default values, side effects, and cleanup responsibilities. Use `@param` and `@returns` when they clarify usage. Avoid repeating types already declared in TypeScript.
