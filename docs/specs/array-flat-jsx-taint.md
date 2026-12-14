# Literal-array flat JSX boundary inspection

Inspect inline JSX values carried by literal-array `flat()` results crossing a local client-component boundary. Flattening removes array nesting, not JSX values; nested containers are already inspected at these boundaries.

- Recognize dot access, static string bracket access, and parenthesized receivers/callees. Require a literal array receiver after unwrapping parentheses.
- Inspect receiver elements with the existing JSX value inspector, including nested arrays/objects, spreads, and supported collection calls.
- Do not evaluate the depth argument or inspect it as a result value. Omitted, zero, finite, and infinite depths all retain JSX for boundary inspection, whether still nested or flattened. Extra arguments do not contribute result elements.
- Cover attributes, spread props, and children; preserve general scalar taint, source locations, one finding per boundary input, source-order traversal, the existing depth limit of 24, and the three-source cap.
- Clean JSX, empty/sparse arrays, uninvoked function-valued elements, and discarded comma operands must not introduce findings. Do not newly inspect identifier/custom/chained receivers or dynamic/concatenated method names.
- Runtime overrides, invalid-depth exceptions/coercion, mutation tracking, and type-aware collection analysis are out of scope. Do not change general expression taint, dependencies, configuration, or rule IDs.

Acceptance: analyzer and built-CLI tests cover depths, static bracket and parenthesized forms, nested containers/calls, spreads, attributes, children, scalar taint, clean/unsupported controls, argument-only JSX, violation exit status 1, locations, and capped provenance.
