# Literal Object.assign JSX boundary inspection

## Goal

Detect sensitive JSX carried by inline literal target/source objects in
`Object.assign` results at local client-component boundaries.

## Behavior

- Recognize dot and quoted-string bracket access on syntactic `Object`, with
  parenthesized receivers, callees, targets and sources.
- Require an explicit, non-spread literal-object first argument (the target).
  Inspect it and every subsequent explicit literal-object source in call order.
- Ignore spread call arguments without expanding them. Continue inspecting later
  explicit sources, whose source role does not depend on their numeric position.
- Reuse boundary-local inspection for nested containers, literal property spreads,
  supported collection calls, JSX attributes, named/spread props and children.
- Do not invoke function-valued properties or methods. Ignore stored objects,
  array/non-object targets and sources, dynamic methods and custom receivers.
- Preserve scalar analysis, rule IDs, finding locations, first-match provenance,
  deduplication, depth limit 24 and the three-source provenance cap.

## Limits

Syntax-based and boundary-local, not execution or exact object construction.
Conservatively inspect values even when later sources overwrite them. Do not model
mutation of stored targets, property enumerability, getters, runtime exceptions,
builtin shadowing/overrides, object identity or interprocedural/type-aware flow.
These exclusions concern JSX inspection, not existing scalar taint behavior.

## Acceptance

Analyzer and built-CLI regressions cover target/source values, call variants,
nested values, attributes, boundary props/spreads/children, provenance and
single-finding deduplication, plus clean and unsupported inputs.
Run `npm test`, `npm run lint` and `git diff --check`.
