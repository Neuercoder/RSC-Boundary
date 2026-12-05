# Milestone: Immediately Invoked Function JSX Boundary Inspection

## Goal

Close the boundary-local detection gap for sensitive JSX returned by inline,
immediately invoked synchronous functions.

## Deliverables

- [x] Specify the behavior, compatibility guarantees, and explicit scope limits
  in `docs/specs/iife-jsx-taint.md`.
- [x] Inspect concise and explicit block returns from zero-argument,
  parameterless inline arrow/function calls at client boundaries.
- [x] Skip uninvoked nested functions and preserve existing scalar taint.
- [x] Add positive and negative fixture coverage with analyzer and built-CLI
  assertions for finding identity, provenance, locations, and exit status.
- [x] Document the feature in README.

## Verification

The baseline scanner reports only the pre-existing scalar leak in the new
fixture. With the implementation, analyzer and built-CLI regressions pass and
report all ten expected boundary findings, with clean controls excluded.
`npm test` (including build), `npm run lint`, and `git diff --check` pass. No new rule,
configuration option, runtime dependency, or general expression-taint behavior
is introduced.
