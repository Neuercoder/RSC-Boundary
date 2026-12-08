# Array.from JSX mapper returns

## Goal
Detect sensitive JSX returned by inline synchronous Array.from mappers when the
result crosses a local client-component boundary.

## Behavior
- Recognize syntactic Array.from and Array["from"] / Array['from'] calls.
  Accept parenthesized callees and mapper arguments.
- Inspect the second argument only when it is an inline arrow or function
  expression. An optional third thisArg does not change return inspection.
- Reuse existing callback-return traversal for concise, block and branch returns,
  nested collections, arrays, objects, props, spread props, children and attributes.
- Preserve scalar return detection, private-source provenance, finding locations,
  one finding per boundary input, depth limit 24 and the three-source cap.
- Do not inspect named, async or generator mappers; discarded expressions;
  uninvoked nested bodies; dynamic/concatenated method keys; other receivers; or
  functions passed in the iterable argument position.
- Recognition is syntactic, not global binding resolution: aliases of Array and
  parenthesized receiver expressions are outside scope, and a shadowed identifier
  spelled Array is not distinguished from the global constructor.
- Keep general expression taint, configuration, dependencies and rule IDs unchanged.

## Verification
Add a dedicated fixture with positive and clean controls, analyzer and built-CLI
regressions. Assert exact finding counts, boundary input names, source provenance,
locations, source cap and CLI violation exit status. Run the full suite (including
build), lint and whitespace checks.
