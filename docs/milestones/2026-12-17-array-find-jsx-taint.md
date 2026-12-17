# Milestone: Literal-array find / findLast JSX values

Date: 2026-12-17

## Objective

Close the next literal-array JSX boundary gap after `at()` by inspecting values carried by `find()` and `findLast()`.

## Deliverables

- Reuse literal-array receiver inspection for both methods through dot/static bracket access and parenthesized forms.
- Conservatively inspect elements without executing predicates or stored functions, and without treating other arguments as result values.
- Add analyzer and built-CLI positive regressions, clean controls, unsupported receivers, and index-returning method controls.
- Document selection imprecision and update the README milestone summary.

## Acceptance

The complete test suite (including build), lint, and whitespace checks pass. Existing rule IDs, source locations, provenance limits, and unsupported receiver behavior remain unchanged.

Spec: [Literal-array find / findLast JSX boundary inspection](../specs/array-find-jsx-taint.md).
