# Inline collection JSX return inspection

## Goal
Detect sensitive JSX returned by inline synchronous `map` and `flatMap`
callbacks when their results cross an existing client boundary.

## Behavior
- At boundary inspection sites, inspect a direct property-access `map` or
  `flatMap` call's first argument when it is an inline arrow/function expression,
  unwrapping parentheses around that callback.
- Inspect concise arrow bodies and explicit block returns, including branches;
  skip nested functions and expressions that are not returned.
- Recurse through the existing boundary-local JSX/container/wrapper rules.
- Support props, spread props, children, and nested JSX attributes.
- Preserve scalar call taint, source provenance, finding locations, one finding
  per boundary input, depth limit 24, and the three-source cap.
- Use the existing syntactic collection-method heuristic, not type resolution.
  Callback parameter binding and general expression taint remain unchanged.

## Non-goals and clean controls
Do not infer returned JSX for other methods (including `forEach`, `filter`,
and `reduce`), named callbacks, async/generator callbacks, discarded JSX, or
uninvoked nested functions. Do not execute code or analyze reachability/array
length. Existing scalar taint can still independently produce findings.

## Acceptance
Analyzer and built CLI tests identify all leaking inputs in the fixture,
exclude clean controls, preserve private-environment provenance and locations,
and retain CLI exit status 1. Existing tests and lint remain green.
