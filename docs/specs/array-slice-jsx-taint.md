# Literal-array slice JSX boundary inspection

## Goal

Detect sensitive inline JSX carried by literal-array `slice()` results across a local client-component boundary, closing the next literal-array transformer gap after `flat()`.

## Behavior

- Recognize `slice()` via dot or static string bracket access, including parenthesized callees and receivers. Require an array literal after unwrapping receiver parentheses.
- Inspect receiver elements through the existing JSX value inspector, including nested arrays/objects, spreads, and supported collection calls.
- Conservatively inspect all receiver elements, regardless of start/end indices. Index evaluation and range selection are out of scope: even a statically empty slice may produce a finding.
- Do not inspect start, end, or extra arguments as result elements, or invoke function-valued elements.
- Cover attributes, spread props, children, and scalar taint; preserve existing source-order traversal, source locations, one finding per boundary input, depth limit 24, and three-source cap.
- Do not newly inspect identifier/custom/chained receivers, dynamic or concatenated method names, discarded comma operands, or clean/empty/sparse arrays.

## Scope and acceptance

Runtime method overrides, mutation tracking, type-aware collections, and exact range analysis are out of scope. No changes to general expression taint, dependencies, configuration, or rule IDs.

Analyzer and built-CLI regressions cover no indices, start/end and negative indices, conservative empty ranges, access forms, nested containers/calls, spreads, attributes, children, scalar taint, ignored arguments, clean/unsupported controls, exit status 1, locations, and capped provenance. The full test suite (including build), lint, and whitespace checks must pass.
