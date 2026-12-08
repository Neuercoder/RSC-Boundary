# Milestone: Array.from JSX mapper returns

Date: 2026-12-08

## Objective
Extend collection JSX inspection to inline synchronous mappers passed as the
second argument to Array.from, including quoted bracket access.

## Spec
- [Array.from JSX mapper returns](../specs/array-from-jsx-taint.md)

## Deliverables
- Boundary-local Array.from recognition that reuses callback-return traversal.
- Dedicated fixture covering concise/block/branch returns, nested containers and
  calls, attributes, optional thisArg, scalar returns, spread props and children.
- Clean controls for unsupported callbacks, keys, receivers and argument positions.
- Analyzer and built-CLI regressions preserving provenance, locations and source cap.

## Validation
- Before implementation, the new regressions reproduced missing findings and the
  CLI's incorrect clean exit.
- Full test suite (including build), lint and whitespace checks pass.
