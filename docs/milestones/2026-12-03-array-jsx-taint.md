# Milestone: Inline Array JSX Boundary Inspection

## Goal
Close the local client-boundary detection gap for sensitive explicit JSX inside
inline arrays, including nested arrays and array spread elements.

## Deliverables
- Boundary-local recursive array inspection, reusing existing JSX inspection.
- Retained scalar taint, wrapper handling, result-only traversal, depth limit,
  source cap, and one finding per boundary input.
- Regression fixture covering ten leaking props, two leaking rendered children,
  and seven public/discarded/guard controls.
- Analyzer and built-CLI assertions for count, rule, provenance, locations,
  clean controls, and exit code.
- Scope and limits recorded in the inline array JSX specification.

## Verification
- Regression reproduced before the fix: one finding where 12 were expected.
- Full test suite passes, including build and built-CLI coverage.
- Lint and whitespace validation pass.
- No changes to general expression taint, rules, configuration, or dependencies.
