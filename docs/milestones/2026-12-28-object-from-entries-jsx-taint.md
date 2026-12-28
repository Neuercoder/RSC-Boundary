# Literal Object.fromEntries JSX boundary inspection

- Detect sensitive JSX in inline entry-tuple values passed through
  `Object.fromEntries` into local client boundaries.
- Support dot, quoted bracket and parenthesized forms; recursively inspect value
  containers, supported collection calls and JSX attributes.
- Ignore keys, extra tuple/call arguments, spread elements, stored/custom inputs
  and uninvoked function values.
- Retain existing scalar analysis and bounded, deduplicated provenance.

## Limits

Boundary-local syntax inspection, not execution or exact object construction.
See the [spec](../specs/object-from-entries-jsx-taint.md) for the supported subset.

## Verification

Analyzer and built-CLI regressions fail before implementation and pass after it.
Required checks: `npm test`, `npm run lint`, and `git diff --check`.
