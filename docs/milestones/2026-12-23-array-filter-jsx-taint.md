# Literal-array filter JSX boundary inspection

- Detects sensitive JSX in literal-array `filter` receivers crossing local client
  boundaries, including quoted-string bracket and parenthesized call forms.
- Recursively inspects nested arrays, objects, spreads, collection calls, JSX
  attributes, named props, spread props, and children.
- Inspects receiver elements conservatively, even with always-false predicates.
- Does not invoke function-valued elements or treat predicate returns, `thisArg`,
  ignored extra arguments, or spread arguments as returned JSX.
- Preserves scalar taint, rule IDs, finding locations, per-input deduplication,
  traversal order, depth limit 24, and three-source cap.

## Limits

Syntax-based only: no predicate execution, parameter binding, runtime override
modeling, identifier/custom/chained receivers, or dynamic/template-literal method
names. See the [spec](../specs/array-filter-jsx-taint.md).

## Verification

- Analyzer and built CLI regressions fail before implementation and pass after it.
- Dedicated fixture includes positive, clean, and unsupported controls with
  provenance, location, bounded-source, and deduplication assertions.
- `npm test`, `npm run lint`, and `git diff --check` pass.
