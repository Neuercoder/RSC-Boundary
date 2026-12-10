# Mapper-free Array.from JSX values

- Goal: detect sensitive inline JSX carried by `Array.from(iterable)` without a mapper at local client boundaries.
- Implement boundary-local iterable traversal using the existing JSX value inspector, including static bracket access and parenthesized callees.
- Preserve mapper semantics: never inspect the original iterable when a mapper or spread call argument is supplied.
- Add dedicated analyzer and built-CLI fixtures with positive cases and clean/unsupported controls.
- Acceptance: full test suite (including build), lint, and whitespace checks pass.
- Specification: [Mapper-free Array.from JSX boundary inspection](../specs/array-from-values-jsx-taint.md).
