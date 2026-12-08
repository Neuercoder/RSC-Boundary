# Inline Array JSX Boundary Inspection

## Behavior
At existing local client-component boundary inspection sites, inspect each
inline array element for sensitive explicit JSX inputs. Recurse into nested
arrays and array spread expressions, using the existing wrapper, conditional,
and logical-result rules. Apply this to props, rendered children, and JSX
nested inside attributes or children.

Preserve scalar element taint, environment-source provenance, valid finding
locations, existing rule messages, and at most one finding per boundary input.
Array holes and empty arrays are clean. Keep the depth limit of 24 and the
three-source cap.

## Clean controls and scope
Do not traverse discarded comma operands, void operands, or JSX arrays used
only as truthiness guards or ternary conditions. Public arrays remain clean.

This is boundary-local inspection, not general JSX taint propagation. Stored
JSX aliases, helper-returned JSX, JSX hidden inside object properties, and
cross-module rendering remain out of scope. No changes to general expression
taint, exports, external sinks, configuration, rules, or dependencies.

## Acceptance
The array-JSX fixture yields exactly 12 client-boundary findings: ten named
props and two rendered children. Coverage includes direct, nested, spread,
wrapped, conditional, logical, attribute-nested, sparse, duplicate-sensitive,
and mixed scalar arrays. Every finding retains `process.env.PRIVATE_VALUE`
provenance and a valid location. Seven public/discarded/guard controls produce
no findings. The built CLI emits the same findings as JSON and exits 1.
