# Milestone: Inline collection JSX returns
Date: 2026-12-06

## Scope
Extend boundary-local JSX inspection to synchronous inline `map` and `flatMap`
callback returns. Reuse IIFE return traversal without changing general taint,
configuration, rules, or dependencies.

Specification: [collection-jsx-taint](../specs/collection-jsx-taint.md).

## Acceptance
- Cover concise/block/function/branch returns and nested containers.
- Exercise props, spreads, children, nested attributes, and scalar compatibility.
- Retain clean controls for discarded JSX, other methods, and non-inline or
  asynchronous callbacks.
- Pass build, analyzer/CLI regression tests, lint, and whitespace checks.

## Verification
The baseline analyzer and built CLI reported only the existing scalar leak
in the fixture; the new regression tests failed before implementation.
With collection JSX inspection, both report every expected boundary finding,
retain private-environment provenance and locations, and exclude clean controls.
`npm test` (including build), `npm run lint`, and `git diff --check` pass.
