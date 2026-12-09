# Array.of JSX values

## Goal
Detect sensitive JSX carried by inline Array.of arguments when the resulting
collection crosses a local client-component boundary.

## Behavior
- Recognize syntactic Array.of and Array["of"] / Array['of'] calls, including
  parenthesized callees.
- Inspect arguments in order, including spread arguments, using the existing
  boundary-local value traversal. Support nested arrays, objects, collection
  callbacks, JSX attributes, spread props and children.
- Treat functions passed to Array.of as values, not invoked callbacks. Do not
  inspect JSX inside their uninvoked bodies or discarded comma operands.
- Preserve scalar taint, private-source provenance, finding locations, one finding
  per boundary input, the depth limit of 24 and the three-source cap.
- Do not recognize other receivers, dynamic or concatenated method keys, aliases
  of Array, or parenthesized receiver expressions. Recognition is syntactic;
  shadowed identifiers spelled Array are not distinguished from the global.
- Keep general expression taint, dependencies, configuration and rule IDs unchanged.

## Verification
Add a dedicated fixture covering direct/quoted/parenthesized calls, later
arguments, nested containers and calls, spread arguments, attributes, spread props,
children and scalar values. Include clean public/empty calls and unsupported
receiver/key/function/discarded-value controls. Analyzer and built-CLI regressions
must assert exact findings, boundary input names, provenance, locations, source
cap and CLI violation exit status. Run the full suite, lint and whitespace checks.
