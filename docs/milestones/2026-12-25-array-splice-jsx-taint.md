# Literal-array splice JSX boundary inspection

- Detects sensitive JSX in literal-array `splice()` removed-element results at
  local client-component boundaries.
- Supports dot, quoted-string bracket, and parenthesized call forms, reusing
  recursive inspection for containers, spreads, attributes, props, and children.
- Conservatively inspects every receiver element without modeling deletion ranges
  or mutation; call arguments and insertions are not treated as returned JSX.
- Preserves scalar taint, locations, rule IDs, deduplication, traversal order,
  depth limit 24, and the three-source cap.

## Limits

Syntax-based only; no exact selection, mutation tracking, runtime override
modeling, identifier/custom/chained receivers, or dynamic method expressions.
See the [spec](../specs/array-splice-jsx-taint.md).

## Verification

Analyzer and built-CLI regressions fail before implementation and pass afterward.
Dedicated fixtures cover positive, clean, and unsupported forms with provenance,
location, deduplication, and bounded-source assertions. `npm test`, `npm run lint`,
and `git diff --check` pass.
