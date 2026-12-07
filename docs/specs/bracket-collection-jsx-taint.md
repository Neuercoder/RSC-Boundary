# String-literal bracket collection JSX returns

## Goal
Detect sensitive JSX returned by inline synchronous callbacks in
`items["map"](...)` and `items["flatMap"](...)` when their results cross a local
client-component boundary, matching the existing dot-call behavior.

## Behavior
- Accept string-literal element access, including either quote style and
  parenthesized callees/callbacks. Do not resolve dynamic or concatenated keys.
- Reuse collection JSX return inspection for concise arrows, explicit block and
  branch returns, function expressions, and nested calls/containers.
- Apply to props, spread props, rendered children, and nested JSX attributes.
- Preserve private-source provenance, finding locations, one finding per
  boundary input, depth limit 24, and the three-source cap.
- Preserve clean controls for public JSX, other methods, named callbacks,
  async/generator callbacks, discarded expressions, and uninvoked nested bodies.
- Keep general expression taint, method receiver heuristics, configuration,
  dependencies, and rule identifiers unchanged.

## Verification
Add a dedicated fixture with analyzer and built-CLI regressions. Check exact
findings, provenance, locations, and CLI violation exit status. Run the full
test suite (including build), lint, and whitespace checks.
