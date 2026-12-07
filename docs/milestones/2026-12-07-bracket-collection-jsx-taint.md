# Milestone: Bracket collection JSX returns
Date: 2026-12-07

## Scope
Bring string-literal bracket `map` and `flatMap` calls into parity with dot calls
for boundary-local inspection of inline callback JSX return values.

Specification: [bracket-collection-jsx-taint](../specs/bracket-collection-jsx-taint.md).

## Acceptance
- Detect leaking JSX through quoted method calls, nested containers, branch
  returns, props, spreads, children, and nested attributes.
- Preserve existing callback restrictions and exclude dynamic method keys.
- Verify source provenance, finding locations, and CLI violation exit status.
- Pass the full test suite, build, lint, and whitespace checks.

## Verification
Before the implementation, the dedicated fixture produced no findings and both
new regression tests failed. The implementation reuses the existing callback
return traversal and changes only boundary-local method recognition.

The completed analyzer and built CLI detect all expected leaking boundary inputs
and exclude the clean controls. The full test suite (including build), lint,
and whitespace checks pass.
