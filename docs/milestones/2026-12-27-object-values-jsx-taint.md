# Literal-object values/entries JSX boundary inspection

- Detect sensitive JSX carried by inline `Object.values` and `Object.entries`
  calls across local client-component boundaries.
- Support dot, quoted-string bracket, and parenthesized forms, recursively
  inspecting property values, containers, spreads, attributes, props, children,
  and supported nested collection expressions.
- Ignore extra arguments, spread call arguments, and `Object.keys`. Do not
  invoke function-valued JSX properties or expand identifier/custom inputs.
- Preserve existing scalar object taint and bounded, deduplicated provenance.

## Limits

Boundary-local syntax inspection, not execution or exact object enumeration.
Builtin shadowing/overrides, duplicate keys, symbols, mutation and type-aware
dataflow are not modeled. See the [spec](../specs/object-values-jsx-taint.md).

## Verification

Analyzer and built-CLI regressions fail before implementation and pass after it.
Required checks: `npm test`, `npm run lint`, and `git diff --check`.
