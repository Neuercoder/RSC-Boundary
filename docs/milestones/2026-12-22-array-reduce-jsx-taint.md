# Literal-array reducer JSX boundary inspection

- Detects sensitive explicit JSX returned by synchronous inline `reduce` and
  `reduceRight` callbacks across local client-component boundaries.
- Inspects known second-position initial values, even with later spreads.
- Supports dot/quoted-string bracket calls and parenthesized receivers, callees,
  and callbacks; concise, block, and branching returns reuse the existing return
  walker, excluding nested functions.
- Reuses recursive boundary inspection for nested containers, collection calls,
  JSX attributes/children, named props, spread props, and children.
- Does not assume receiver elements reach the result, invoke stored/returned
  functions, or inspect ignored extra arguments as result values.
- Preserves scalar taint, rule IDs, finding locations, per-input deduplication,
  depth limit 24, and three-source cap.

## Limits

Inspection is conservative and syntax-based: initial values and explicit returns
may be reported even if discarded at runtime. No accumulator/element binding or
iteration modeling. Identifier/custom/chained receivers, stored callbacks,
async/generator callback returns, template-literal/dynamic method names, and spread-hidden initial
values remain unsupported. See the [spec](../specs/array-reduce-jsx-taint.md).

## Verification

- Regression fails before implementation and passes after it.
- Analyzer and built CLI cover positive and clean/unsupported controls, provenance,
  locations, and bounded/deduplicated findings.
- `npm test`, `npm run lint`, and `git diff --check` pass.
