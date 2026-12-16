<p align="center"><img src="docs/assets/banner.png" alt="deno-json-merge: A small Deno module that deep merges two JSON objects" width="880"></p>

<p align="center"><strong>A small Deno module that deep merges two JSON objects</strong></p>

<p align="center"><a href="LICENSE"><img src="https://img.shields.io/github/license/conao3/deno-json-merge" alt="License"></a> <a href="https://github.com/conao3/deno-json-merge/stargazers"><img src="https://img.shields.io/github/stars/conao3/deno-json-merge?style=flat" alt="GitHub stars"></a></p>

<p align="center"><a href="#installation">Installation</a> | <a href="#usage">Usage</a> | <a href="#testing">Testing</a> | <a href="#license">License</a></p>

<h1>deno-json-merge</h1>

A lightweight Deno module for deep merging JSON objects.

## Overview

Merge two objects containing JSON data. The second object takes precedence at
each overlapping property, while matching nested objects merge recursively.

## Installation

Import directly from the module:

```typescript
import { main } from "./json-merge.ts";
```

## Usage

```typescript
import { main } from "./json-merge.ts";

const source = {
  name: "config",
  settings: {
    theme: "dark",
    fontSize: 14,
  },
};

const updates = {
  settings: {
    fontSize: 16,
    language: "en",
  },
};

const result = main(source, updates);
// Result:
// {
//   name: "config",
//   settings: {
//     theme: "dark",
//     fontSize: 16,
//     language: "en"
//   }
// }
```

## Behavior

- `main(source, update)` changes and returns `source`. A new or replaced object
  or array can share a reference with `update`.
- Only own, enumerable string-keyed properties are merged. Properties absent
  from `update` keep their existing values.
- Scalars (including `null`) and mismatched types are replaced by the value from
  `update`. In particular, objects and arrays replace one another.
- By default, arrays merge by index, recursively merging matching containers.
  Indexes with no update are left alone.
- Supply two objects or two arrays at the top level. Inputs should be acyclic
  JSON data.

### Replace arrays or leave the inputs untouched

Pass `arrayStrategy: "replace"` to take each update array as-is instead of
merging its indexes. An empty array clears the old values. Pass
`immutable: true` to get an independent copy without modifying either input. You
can combine the options:

```typescript
import { main } from "./json-merge.ts";

const source = { servers: ["primary", "backup"], retry: true };
const update = { servers: ["new"] };

const result = main(source, update, {
  arrayStrategy: "replace",
  immutable: true,
});
// result: { servers: ["new"], retry: true }
// source: { servers: ["primary", "backup"], retry: true }
```

## Testing

The suite has no external dependencies and needs no runtime permissions:

```bash
deno fmt --check
deno lint
deno check --no-remote --no-npm json-merge.ts json-merge_test.ts
deno test --cached-only
```

## License

Apache License 2.0
