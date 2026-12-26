export interface MergeOptions {
  /** How to merge arrays when both values are arrays. Defaults to "merge" (by index). */
  arrayStrategy?: "merge" | "replace";
  /** Return an independent merged copy instead of mutating the source. */
  immutable?: boolean;
}

function isContainer(value: unknown): value is object {
  return typeof value === "object" && value !== null;
}

function mergeInto(
  target: object,
  update: object,
  arrayStrategy: NonNullable<MergeOptions["arrayStrategy"]>,
): void {
  if (target === update) return;

  function frame(target: object, update: object) {
    return {
      destination: target as Record<string, unknown>,
      overlay: update as Record<string, unknown>,
      keys: Object.keys(update),
      index: 0,
    };
  }

  // Resume each parent after its child to preserve depth-first writes.
  const stack = [frame(target, update)];
  while (stack.length) {
    const top = stack[stack.length - 1];
    const { destination, overlay, keys } = top;
    if (top.index === keys.length) {
      stack.pop();
      continue;
    }
    const key = keys[top.index++];
    const own = Object.prototype.hasOwnProperty.call(destination, key);
    const current = own ? destination[key] : undefined;
    const incoming = overlay[key];

    if (
      isContainer(current) &&
      isContainer(incoming) &&
      Array.isArray(current) === Array.isArray(incoming) &&
      (!Array.isArray(incoming) || arrayStrategy === "merge")
    ) {
      if (current !== incoming) stack.push(frame(current, incoming));
    } else if (own) {
      destination[key] = incoming;
    } else {
      Object.defineProperty(destination, key, {
        value: incoming,
        writable: true,
        enumerable: true,
        configurable: true,
      });
    }
  }
}

/** Deep-merge JSON objects (or two arrays), mutating source by default. */
export function main(
  source: object,
  update: object,
  { arrayStrategy = "merge", immutable = false }: MergeOptions = {},
): object {
  if (
    !isContainer(source) || !isContainer(update) ||
    Array.isArray(source) !== Array.isArray(update)
  ) {
    throw new TypeError("Expected two JSON objects or two arrays");
  }
  if (arrayStrategy !== "merge" && arrayStrategy !== "replace") {
    throw new TypeError('arrayStrategy must be "merge" or "replace"');
  }

  const target = immutable ? structuredClone(source) : source;
  const overlay = immutable ? structuredClone(update) : update;

  if (
    arrayStrategy === "replace" && Array.isArray(target) &&
    Array.isArray(overlay) && target !== overlay
  ) {
    target.length = 0;
    target.length = overlay.length;
  }

  mergeInto(target, overlay, arrayStrategy);
  return target;
}
