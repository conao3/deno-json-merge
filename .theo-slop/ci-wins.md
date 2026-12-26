# CI execution time

One opportunity in .github/workflows/ci.yml saves a median 0.8419 seconds per
cold local check job. Deno test type-checks the test and its local import, which
together cover both TypeScript files. Reassess coverage if the repository gains
modules outside this graph.

A runs the two current commands in sequence.

```sh
deno check --no-remote --no-npm json-merge.ts json-merge_test.ts
deno test --cached-only
```

B combines the checks while retaining dependency restrictions.

```sh
deno test --cached-only --no-remote --no-npm
```

Five AB pairs on Deno 2.9.9 in the Cloud VM use a fresh temporary DENO_DIR per
arm, shared within A. Python perf_counter measures subprocess wall seconds
including startup, excluding setup, runner queues, formatting and lint. All
commands exit 0 with all 14 tests passing in both arms. Hosted runner savings
may differ.

| A seconds | B seconds |
| --------: | --------: |
|    2.2681 |    1.4262 |
|    2.0491 |    1.2266 |
|    2.0273 |    0.9977 |
|    1.8327 |    1.0585 |
|    1.9207 |    0.8849 |

The single job cancels superseded runs by ref and times out after 15 minutes. No
Nix, Cargo, external module downloads, single-job flags, source-built tools or
duplicate builds require changes. Checkout v7.0.1 and setup-deno v2.0.5 use
release tags matching actions.lock. Documentation only.

WORKFLOW_ACTIONS_LOCK_NEEDED: no
