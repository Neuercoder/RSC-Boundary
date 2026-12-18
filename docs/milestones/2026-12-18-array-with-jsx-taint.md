# Milestone: Literal-array with JSX values

Date: 2026-12-18

## Objective

Extend literal-array JSX boundary inspection to `with()` copies, covering both retained receiver elements and the replacement value.

## Deliverables

- Support dot/static-string bracket access and parenthesized callees/receivers.
- Inspect the receiver and positional replacement without evaluating indices or invoking stored functions.
- Add analyzer and built-CLI regressions for boundary props, spread props, children, nested values, scalar taint, provenance, and clean/unsupported controls.
- Document conservative replacement semantics and update the README.

## Acceptance

The complete test suite (including build), lint, and whitespace checks pass. Preserve rule IDs, locations, depth limits, and bounded provenance. No dependency or configuration changes.

Spec: [Literal-array with JSX boundary inspection](../specs/array-with-jsx-taint.md).
