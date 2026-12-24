# Literal-array pop/shift JSX boundary inspection

## Goal

Detect sensitive inline JSX carried by literal-array `pop()` and `shift()` results
across a local client-component boundary.

## Behavior

- Recognize dot and quoted-string bracket calls, including parenthesized receivers
  and callees. Require a literal-array receiver after unwrapping parentheses.
- Conservatively inspect all receiver elements without modeling endpoint selection
  or mutation. Non-selected elements can intentionally produce false positives,
  matching the existing `at()` inspection policy.
- Recursively inspect nested arrays, objects, spreads, supported collection calls,
  and JSX attributes. Apply to named props, spread props, and children.
- Ignore all call arguments as returned JSX, including callbacks and spreads;
  neither method returns an argument. Do not invoke function-valued elements.
- Preserve scalar taint, rule IDs, finding locations, per-input deduplication,
  traversal order, depth limit 24, and the three-source cap.

## Limits

Syntax-based only: identifier/custom/chained receivers, dynamic/template-literal/
concatenated method names, runtime overrides, and mutation tracking are outside
this milestone. Exact first/last-element selection is not modeled. Clean, empty,
and sparse arrays, discarded comma operands, and functions returning sensitive JSX
are not newly reported. No dependency or configuration changes.

## Verification

Dedicated analyzer and built-CLI regressions for both methods cover supported
call shapes, nested containers, spreads, attributes, named/spread props, children,
conservative non-selected elements, deduplication, provenance, locations, bounded
sources, scalar taint, and clean/unsupported controls. CLI fixtures exit with
violations. Run `npm test`, `npm run lint`, and `git diff --check`.
