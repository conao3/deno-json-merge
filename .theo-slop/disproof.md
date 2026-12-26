# Independent review on Deno 2.9.9

Reviewed commit `66dd2ef2c406ee75c3409c90b663df58d8149b5d`. B1 is the sole audit
finding. Including the two companion proposals, two survived, none were
disproved and one was vetoed.

## B1 survived - matching objects exhaust the stack

Built two independent chains by wrapping separate empty objects in `{x: child}`
20,000 times. The default `main(a, b)` threw
`RangeError: Maximum call stack size exceeded` with repeated frames at
json-merge.ts:33. Iterative traversal after the throw confirmed distinct nodes
down to both empty leaves and the original source leaf identity. At depth 100
the same check passed and the call returned the source. Neither serialization
nor immutable cloning ran during the merge.

The README permits acyclic JSON without a depth limit. Distinct nodes bypass the
identity shortcut, and each matching object adds a recursive call. The existing
Tables and Columns cases cover shallow recursion. A regression check should
verify successful return, nested identity and leaf content iteratively. Preserve
depth-first key order and in-place writes. Exact failure depth varies.

## CI1 survived - combine local type checking and tests

The test module imports main directly from the only other TypeScript file. With
fresh DENO_DIR directories per arm, I alternated AB and BA for five pairs,
sharing the cache between the two existing commands within A. B ran
`deno test --cached-only --no-remote --no-npm` and printed
`Check json-merge_test.ts` each time. Both arms passed all 14 tests each time.
The median paired wall-time ratio was 1.964x (minimum 1.721x). Raw seconds are
in disproof.json. This applies to the two commands locally. Recheck coverage if
modules outside the test import graph are added.

## PERF1 vetoed - replacing a root array can discard metadata

For immutable replacement, I compared main with the proposed return expression
`structuredClone(update)` on the 30,000 versus 3,000 element fixture in 10wh.md.
After one warmup, all 12 pairs exceeded 8.80x with equal serialized output,
independent root and first values array, and unchanged source length.
Serialization misses named array properties. This direct check exposes the loss.

```ts
const source = Object.assign([1], { meta: { kept: true } });
const update = Object.assign([2], { meta: { added: true } });
const result = main(source, update, {
  immutable: true,
  arrayStrategy: "replace",
});
```

Current result.meta contains both kept and added. Cloning update alone keeps
only added. Clearing length preserves named properties, then mergeInto merges
the two objects. Although named properties are outside serialized JSON arrays,
the public object parameters accept them and the README describes retention of
absent enumerable keys. The proposed guard also matches this case. The existing
immutable root test uses plain arrays and cannot detect the change.

## Scope

Checked the README examples, all 14 tests and both exports against the API
snapshot. Preserve main, MergeOptions, both option fields and their defaults. No
other in-repository callers or intentional victim sleeps were found. No source,
tests, workflow or action pins changed.

WORKFLOW_ACTIONS_LOCK_NEEDED: no
