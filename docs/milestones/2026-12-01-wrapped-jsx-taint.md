# Milestone: Wrapped JSX Boundary Inspection

## Goal
Close the local client-boundary detection gap for explicit JSX wrapped in
`as`, `satisfies`, non-null assertions, `await`, and comma result expressions.

## Deliverables
- Boundary-local recursive unwrapping, reusing existing JSX inspection.
- Result-only comma inspection, without traversing discarded operands.
- Regression fixture with nine leaking props, two leaking rendered children,
  and eight public/discarded/guard controls.
- Analyzer and built-CLI assertions for finding count, rule, provenance,
  locations, clean controls, and exit code.
- Scope and limits recorded in the wrapped-JSX specification.

## Verification
- Regression reproduced before the fix: 0 findings where 11 were expected.
- Full test suite: 71 passing tests, including build and CLI coverage.
- Lint and whitespace validation pass.
- No changes to general expression taint, rules, configuration, or dependencies.
