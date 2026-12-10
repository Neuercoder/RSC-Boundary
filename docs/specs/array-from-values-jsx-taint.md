# Mapper-free Array.from JSX boundary inspection

Inspect inline JSX values in the iterable passed to `Array.from(iterable)` when the result crosses a local client-component boundary. This closes the gap between existing Array.from mapper-return inspection and Array.of value inspection.

- Recognize dot access, static string bracket access, and parenthesized callees on the syntactic `Array` identifier.
- Require exactly one non-spread argument. Traverse its existing inline containers, spreads, and supported collection calls.
- Cover JSX attributes, spread props, and children; preserve scalar taint, provenance, finding locations, one finding per boundary input, depth limit 24, and three-source cap.
- Do not inspect the original iterable when a mapper is supplied: the mapper may discard its sensitive JSX. Continue existing mapper-return inspection instead.
- Do not invoke function-valued iterable entries or inspect discarded comma operands. Dynamic/concatenated method names, other receivers, Array aliases, iterable identifiers, explicit undefined mappers, and runtime iterable semantics are outside this syntactic extension. Shadowing is not distinguished.
- Keep dependencies, configuration, general expression taint, and rule IDs unchanged.

Acceptance: analyzer and built-CLI regressions cover supported forms, nesting, clean controls, mapper-discarded values, and spread call arguments. The CLI must retain violation exit status 1 and source locations.
