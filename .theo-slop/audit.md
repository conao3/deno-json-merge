# Stage 1 audit

Full scope covers json-merge.ts lines 1-76 and json-merge_test.ts lines 1-283.
All 14 tests have observable failure conditions. The table fixtures overlap, but
the second checks an additional recursion through Columns. The assertion helpers
check distinct properties (JSON content, identity and error type). Comments
explain defaults, comparison order and Deno accessor behavior. No redundant
wrappers, duplicated logic, dead paths or sleeps qualify for removal. No
deletions are proposed.

## B1. Deep matching objects exhaust the call stack

At json-merge.ts line 33, each matching container adds a call to mergeInto. Two
distinct acyclic JSON trees with identical contents should merge unchanged. On
Deno 2.9.9 the following throws RangeError (Maximum call stack size exceeded).

```sh
deno eval 'import {main} from "./json-merge.ts"; let a={},b={};for(let i=0;i<20000;i++){a={x:a};b={x:b}} main(a,b)'
```

The failure depth depends on the runtime. Independent review should check source
identity and leaf contents with an iterative traversal. Any iterative merge must
preserve key order and the existing in-place behavior.
