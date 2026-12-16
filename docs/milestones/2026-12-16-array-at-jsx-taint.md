# Milestone: Literal-array `at` JSX values

Date: 2026-12-16

## Objective

Close the next literal-array JSX boundary gap after `slice()` by inspecting inline values carried by `at()`.

## Deliverables

- Add literal-array `at()` receiver inspection through dot/static bracket access and parenthesized forms.
- Reuse conservative element inspection for nested containers, spreads, supported calls, props, and children without evaluating indices or invoking stored functions.
- Add analyzer and built-CLI positive regressions and clean/unsupported controls.
- Document the conservative index behavior and update the README milestone summary.

## Acceptance

The complete test suite (including build), lint, and whitespace checks pass. Existing rule IDs, source locations, provenance limits, and unsupported receiver behavior remain unchanged.

Spec: [Literal-array at JSX boundary inspection](../specs/array-at-jsx-taint.md).
