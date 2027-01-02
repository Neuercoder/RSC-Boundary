# Milestone: Array constructor JSX taint

## Objective

Close the boundary-local JSX inspection gap between array literals/`Array.of`
and explicit `Array(...)` / `new Array(...)` element construction.

## Deliverables

- [Specification](../specs/array-constructor-jsx-taint.md) defining supported
  syntax, conservative value traversal, and non-goals.
- Bounded analyzer support reusing existing JSX boundary inspection without
  executing constructors or function-valued elements.
- Analyzer and built-CLI regressions covering supported and unsupported inputs,
  all boundary kinds, deduplication, and source provenance.
- README coverage update.

## Validation

Before implementation, both focused regressions failed: only the existing scalar
findings were detected, with the JSX constructor inputs missed. After the change,
the focused regressions, full `npm test`, `npm run lint`, and `git diff --check`
pass.
