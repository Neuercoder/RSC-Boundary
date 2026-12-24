# Literal-array pop/shift JSX boundary inspection

- Detects sensitive JSX carried by literal-array `pop()` and `shift()` results
  crossing local client-component boundaries.
- Supports dot, quoted-string bracket, and parenthesized call forms; reuses
  recursive inspection for nested values, spreads, attributes, props, and children.
- Conservatively inspects all receiver elements, including non-selected values.
- Does not treat ignored call arguments or function return bodies as output JSX.
- Preserves existing scalar taint, locations, rule IDs, deduplication, traversal
  order, depth limit 24, and the three-source cap.

## Limits

Syntax-based only; no endpoint selection, mutation tracking, runtime override
modeling, identifier/custom/chained receivers, or dynamic method expressions.
See the [spec](../specs/array-pop-shift-jsx-taint.md).

## Verification

Analyzer and built-CLI regressions fail before implementation and pass afterward.
Dedicated fixtures cover positive, clean, and unsupported forms with provenance,
location, deduplication, and bounded-source assertions. `npm test`, `npm run lint`,
and `git diff --check` pass.
