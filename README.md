<p align="center"><img src="docs/assets/banner.png" alt="deno-json-merge: A small Deno module that deep merges two JSON objects" width="880"></p>

<p align="center"><strong>A small Deno module that deep merges two JSON objects</strong></p>

<p align="center"><a href="LICENSE"><img src="https://img.shields.io/github/license/conao3/deno-json-merge" alt="License"></a> <a href="https://github.com/conao3/deno-json-merge/stargazers"><img src="https://img.shields.io/github/stars/conao3/deno-json-merge?style=flat" alt="GitHub stars"></a></p>

<p align="center"><a href="#installation">Installation</a> | <a href="#usage">Usage</a> | <a href="#testing">Testing</a> | <a href="#license">License</a></p>

<h1>deno-json-merge</h1>

A lightweight Deno module for deep merging JSON objects.

## Overview

This module provides a simple function to recursively merge two objects. When properties exist in both objects, the second object's values take precedence. Nested objects are merged recursively rather than replaced entirely.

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

- Properties from the second object are merged into the first
- Nested objects are merged recursively
- Primitive values from the second object overwrite the first
- New properties from the second object are added to the result

## Testing

Run the test suite with Deno:

```bash
deno test
```

## License

Apache License 2.0
