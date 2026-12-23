# Literal-array filter JSX boundary inspection

## Goal

Detect sensitive JSX preserved by literal-array `filter` calls when passed to a
local client component.

## Supported syntax and behavior

- Recognize dot and quoted-string bracket calls on literal arrays, including
  parenthesized receivers and callees.
- Conservatively inspect all receiver elements without executing the predicate:
  even an element removed by `() => false` can produce a finding.
- Reuse recursive boundary inspection for nested objects, arrays, spreads,
  collection calls, JSX attributes, named props, spread props, and children.
- Do not treat predicate returns, `thisArg`, extra arguments, or spread arguments
  as output JSX. Function-valued elements are not invoked.
- Preserve existing scalar taint, rule IDs, finding locations, one finding per
  boundary input, source-order traversal, depth limit 24, and three-source cap.

## Limits

This is syntax inspection, not filter execution or predicate parameter binding.
Identifier/custom/chained receivers and dynamic/template-literal/concatenated method
names remain unsupported. Runtime overrides, mutation tracking, predicate side
effects, and type-aware collection analysis are outside this milestone.

## Verification

Dedicated analyzer and built CLI regressions cover supported call shapes, nested
containers and calls, attributes, spread props, children, source provenance,
locations, deduplication, and clean/unsupported controls. The CLI exits with
violations for the fixture. Run `npm test`, `npm run lint`, and
`git diff --check`.
