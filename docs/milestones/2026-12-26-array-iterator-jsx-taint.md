# Literal-array iterator JSX boundary inspection

- Inspect sensitive JSX carried by literal-array `values()` and `entries()`
  iterators at local client-component boundaries.
- Support dot, quoted-string bracket, and parenthesized call forms, recursively
  inspecting containers, spreads, nested collection calls, attributes, props,
  and children.
- Ignore call arguments and do not add receiver inspection for index-only
  `keys()` iterators. Function-valued elements are not invoked.
- Preserve scalar taint, rule IDs, locations, provenance, deduplication,
  traversal order, depth limit 24, and the three-source cap.

## Limits

Syntax-based and boundary-local only; no iterator execution, mutation tracking,
runtime overrides, identifier/custom/chained receivers, or dynamic method names.
See the [spec](../specs/array-iterator-jsx-taint.md).

## Verification

Analyzer and built-CLI regression tests cover positive, clean, and unsupported
forms, including both iterator methods and `keys()` exclusion. Regressions are
checked before and after implementation; required checks are `npm test`,
`npm run lint`, and `git diff --check`.
