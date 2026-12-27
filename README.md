<p align="center"><img src="docs/assets/banner.png" alt="deno-json-merge: A small Deno module that deep merges two JSON objects" width="880"></p>
<p align="center"><strong>A small Deno module that deep merges two JSON objects</strong></p>
<p align="center"><a href="LICENSE"><img src="https://img.shields.io/github/license/conao3/deno-json-merge" alt="License"></a> <a href="https://github.com/conao3/deno-json-merge/stargazers"><img src="https://img.shields.io/github/stars/conao3/deno-json-merge?style=flat" alt="GitHub stars"></a></p>
<p align="center"><a href="#quick-start">Quick Start</a> | <a href="#example">Example</a> | <a href="#api">API</a> | <a href="#testing">Testing</a> | <a href="#license">License</a></p>

Merging configuration objects or API payloads in Deno often runs into shallow-spread overwrites, unexpected array mutations, or call-stack overflows on deeply nested trees. `json-merge` (`json-merge.ts`) is a single-file Deno module that deep-merges two JSON objects or arrays using an explicit iterative stack. It copies own enumerable properties only and supports configurable array handling and immutability.

## Quick Start

`json-merge` is distributed as a local module file directly from this repository. Clone the repo and import `main` from `./json-merge.ts`:

```bash
git clone https://github.com/conao3/deno-json-merge.git
cd deno-json-merge
```

```ts
import { main, type MergeOptions } from "./json-merge.ts";

const options: MergeOptions = {
  arrayStrategy: "merge",
  immutable: true,
};

const result = main(
  { server: { host: "127.0.0.1", port: 8080 }, tags: ["api"] },
  { server: { port: 9000 }, tags: ["v2"] },
  options,
);
console.log(JSON.stringify(result, null, 2));
```

## Example

Running the snippet above produces a merged object while leaving the original inputs untouched:

```json
{
  "server": {
    "host": "127.0.0.1",
    "port": 9000
  },
  "tags": [
    "api",
    "v2"
  ]
}
```

## API

- `main(source: object, update: object, options?: MergeOptions): object` deep-merges `update` into `source`.
- `MergeOptions.arrayStrategy`: `"merge"` combines array elements; `"replace"` replaces target arrays with the update array.
- `MergeOptions.immutable`: when `true`, leaves input objects unmutated and returns a fresh structure.
- Iterative stack traversal processes structures up to 20,000 levels deep while avoiding recursion limits.
- Own enumerable properties are merged cleanly, ignoring inherited prototype keys.

## Testing

Run formatting, linting, and offline unit tests with Deno:

```bash
deno fmt --check
deno lint
deno test --cached-only --no-remote --no-npm
```

## License

Licensed under the [Apache License 2.0](LICENSE).
