# Array constructor JSX taint

## Goal

Detect sensitive JSX carried by inline `Array(...)` and `new Array(...)` values
crossing local client-component prop, spread, or children boundaries.
Constructing an array does not sanitize its elements.

## Supported syntax and behavior

- Recognize a syntactic identifier `Array`, including parenthesized callees or
  constructors. Both call and construction forms are supported.
- Inspect arguments in source order, including inline spread values, using the
  existing boundary-local JSX traversal. Inspect nested literal arrays/objects,
  JSX attributes, supported inline collection expressions and nested constructors.
- Treat function-valued arguments as values, not invoked callbacks. Ignore
  discarded comma operands and do not resolve identifiers holding JSX/containers.
- Empty argument lists and numeric length arguments add no JSX findings.
- Preserve existing scalar taint, rules, messages, locations, one finding per
  boundary input, traversal order, depth limit (24), and provenance cap (3).

## Non-goals

No general constructor execution, array length validation, runtime overload or
spread cardinality simulation, stored container lookup, or builtin shadowing
analysis. Aliased/custom constructors and qualified `globalThis.Array` are not
recognized. Existing scalar analysis remains unchanged for all expressions.

## Acceptance

Analyzer and built-CLI regressions cover both forms, parentheses, later arguments,
nested containers, spreads, supported callbacks, composition, attributes, boundary
identity, deduplication, locations, and sensitive-source provenance. Clean and
unsupported cases add no findings; the leaky fixture produces CLI exit status 1.
Run the complete tests, lint, and whitespace checks.
