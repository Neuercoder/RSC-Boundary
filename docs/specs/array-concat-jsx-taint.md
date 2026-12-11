# Literal-array concat JSX boundary inspection

Inspect inline JSX values preserved by `[].concat(...)` when the resulting value crosses a local client-component boundary. This extends the existing inline array and Array.of/Array.from inspections without general call-argument traversal.

- Recognize dot access, static string bracket access, and parenthesized callees. After unwrapping receiver parentheses, require an array literal.
- Inspect the receiver first, then arguments in source order, using the existing JSX value inspector. Unwrap spread arguments; support zero arguments, nested containers, and supported collection calls.
- Cover JSX attributes, spread props, and children. Preserve scalar taint, source provenance, finding locations, one finding per boundary input, the depth limit of 24, and the three-source cap.
- Do not invoke function-valued elements/arguments or inspect discarded comma operands. Clean literal values must not produce findings.
- Do not newly inspect string/custom receivers, receiver identifiers, chained concat receivers, dynamic/concatenated method names, or runtime overrides of Array.prototype or Symbol.isConcatSpreadable. These remain outside this syntactic extension.
- Keep dependencies, configuration, general expression taint, and rule IDs unchanged.

Acceptance: analyzer and built-CLI regressions cover receiver and argument JSX, bracket and parenthesized forms, spreads, nested values/calls, scalar taint, and clean/unsupported controls. The CLI retains violation exit status 1, source locations, and capped provenance.
