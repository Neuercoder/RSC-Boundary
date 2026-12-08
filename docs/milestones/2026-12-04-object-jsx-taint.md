# Milestone: Inline Object JSX Boundary Inspection

## Goal
Close the local client-boundary detection gap for sensitive explicit JSX inside
inline object property values, including nested containers and object spreads.

## Deliverables
- Boundary-local recursive property-value and object-spread inspection.
- Retained scalar object taint, result-only traversal, source provenance,
  finding locations, recursion limit, and one finding per boundary input.
- Regression fixture covering leaking named/spread props and a rendered child,
  with public, empty, discarded, guard-only, and callback-only controls.
- Analyzer and built-CLI coverage, plus behavior and limits in the object JSX spec.
- README implementation status updated.

## Verification
- Regression reproduced before the fix: four findings where 15 were expected.
- Full test suite, including build and built-CLI coverage, passes after the fix.
- Lint and whitespace validation pass.
- No changes to general expression taint, rules, configuration, or dependencies.
