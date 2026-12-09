# Milestone: Array.of JSX values

Date: 2026-12-09

## Objective
Extend inline collection JSX inspection to values carried by Array.of calls,
including quoted bracket access and spread arguments.

## Spec
- [Array.of JSX values](../specs/array-of-jsx-taint.md)

## Deliverables
- Boundary-local Array.of recognition reusing existing JSX value traversal.
- Dedicated fixture covering nested containers, collection callbacks, later and
  spread arguments, attributes, spread props, children and scalar values.
- Clean controls for public/empty values, uninvoked function bodies, discarded
  operands, unsupported receivers and dynamic/concatenated keys.
- Analyzer and built-CLI regressions preserving provenance, locations and source cap.

## Validation
- Before implementation, both new regressions failed: only the existing scalar
  finding was reported instead of the expected boundary findings.
- Full test suite (including build), lint and whitespace checks pass.
