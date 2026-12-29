# Literal Object.assign JSX boundary inspection

- Detect sensitive JSX in inline literal targets and sources of `Object.assign`
  at local client-component boundaries.
- Support static dot/bracket methods, parentheses, nested containers, literal
  property spreads, supported collection calls, attributes, props and children.
- Require a literal-object target. Skip spread call arguments and nonliteral or
  non-object sources, while continuing through later explicit object sources.
- Do not invoke function properties or methods; conservatively inspect overwritten
  values without modeling mutation, execution, enumerability or object identity.
- Retain scalar analysis, rule IDs, locations, traversal order, deduplication,
  depth limit 24 and three-source provenance cap.

## Verification

Analyzer and built-CLI regressions cover supported forms and ignored inputs.
The new regressions failed before implementation (no JSX findings).
Passed checks: `npm test`, `npm run lint`, `git diff --check`.
See [spec](../specs/object-assign-jsx-taint.md) for scope and limitations.
