import { main } from "./json-merge.ts";

// Compare JSON fixtures without depending on property insertion order.
function assertJsonEqual(actual: unknown, expected: unknown): void {
  const stringify = (value: unknown) =>
    JSON.stringify(value, (_, item: unknown) => {
      if (item === null || typeof item !== "object" || Array.isArray(item)) {
        return item;
      }
      const record = item as Record<string, unknown>;
      return Object.fromEntries(
        Object.keys(record).sort().map((key) => [key, record[key]]),
      );
    });

  const received = stringify(actual);
  const wanted = stringify(expected);
  if (received !== wanted) {
    throw new Error(`Expected ${wanted}, received ${received}`);
  }
}

function assertSame(actual: unknown, expected: unknown): void {
  if (!Object.is(actual, expected)) {
    throw new Error("Expected identical values");
  }
}

function assertTypeError(action: () => unknown): void {
  try {
    action();
  } catch (error) {
    if (error instanceof TypeError) return;
    throw error;
  }
  throw new Error("Expected TypeError");
}

Deno.test("merge item on first level", () => {
  const source = {
    "Tables": [
      {
        "Name": "Table1",
        "System": "System1",
      },
    ],
  };

  const other = {
    "Tables": [
      {
        "Name": "Table1",
        "Description": "Table1 description",
      },
    ],
  };

  const expected = {
    "Tables": [
      {
        "Name": "Table1",
        "System": "System1",
        "Description": "Table1 description",
      },
    ],
  };

  assertJsonEqual(main(source, other), expected);
});

Deno.test("merge item on second level", () => {
  const source = {
    "Tables": [
      {
        "Name": "Table1",
        "System": "System1",
        "Columns": [
          {
            "Name": "Column1",
            "Type": "String",
          },
        ],
      },
    ],
  };

  const other = {
    "Tables": [
      {
        "Name": "Table1",
        "Description": "Table1 description",
        "Columns": [
          {
            "Name": "Column1",
            "PrimaryKey": true,
          },
        ],
      },
    ],
  };

  const expected = {
    "Tables": [
      {
        "Name": "Table1",
        "System": "System1",
        "Description": "Table1 description",
        "Columns": [
          {
            "Name": "Column1",
            "Type": "String",
            "PrimaryKey": true,
          },
        ],
      },
    ],
  };

  assertJsonEqual(main(source, other), expected);
});

Deno.test("returns the source and updates nested objects in place by default", () => {
  const nested = { count: 1, retained: true };
  const source = { nested };
  const update = { nested: { count: 0, added: false } };

  assertSame(main(source, update), source);
  assertSame(source.nested, nested);
  assertJsonEqual(source, {
    nested: { count: 0, retained: true, added: false },
  });
  assertJsonEqual(update, { nested: { count: 0, added: false } });
});

Deno.test("treats null as a value, not a mergeable object", () => {
  assertJsonEqual(
    main(
      { drop: { enabled: true }, fill: null, items: [{ enabled: true }] },
      { drop: null, fill: { enabled: false }, items: [null] },
    ),
    { drop: null, fill: { enabled: false }, items: [null] },
  );
});

Deno.test("replaces arrays with objects and objects with arrays", () => {
  assertJsonEqual(
    main(
      { toObject: [1, 2], toArray: { enabled: true } },
      { toObject: { replacement: true }, toArray: [] },
    ),
    { toObject: { replacement: true }, toArray: [] },
  );
});

Deno.test("merges arrays by index and keeps unmatched trailing entries by default", () => {
  const source = [{ kept: true }, 25, 50];
  const other = [{ added: true }, 5];

  assertSame(main(source, other), source);
  assertJsonEqual(source, [{ kept: true, added: true }, 5, 50]);
  assertJsonEqual(main([1], [2, 3]), [2, 3]);
});

Deno.test("merges only enumerable own properties", () => {
  const update = Object.assign(Object.create({ inherited: true }), {
    visible: true,
  });
  Object.defineProperty(update, "hidden", { value: true });

  assertJsonEqual(main({}, update), { visible: true });
});

Deno.test("keeps inherited values and setters out of the merge", () => {
  const inherited = { original: true };
  let setterCalls = 0;
  // Model the Object.prototype.__proto__ accessor, which Deno omits by default.
  const source = Object.create({
    get settings() {
      return inherited;
    },
    set settings(_value: unknown) {
      setterCalls++;
    },
  });

  main(source, { settings: { added: true } });

  assertJsonEqual(source, { settings: { added: true } });
  assertJsonEqual(inherited, { original: true });
  assertSame(setterCalls, 0);
});

Deno.test("treats __proto__ as an ordinary JSON key", () => {
  for (const immutable of [false, true]) {
    const update = JSON.parse('{"nested":{"__proto__":{"polluted":true}}}');
    const result = main({ nested: {} }, update, { immutable }) as {
      nested: object;
    };

    assertSame(
      JSON.stringify(result),
      '{"nested":{"__proto__":{"polluted":true}}}',
    );
    assertSame(Object.getPrototypeOf(result.nested), Object.prototype);
    assertSame("polluted" in {}, false);
  }
});

Deno.test("optionally replaces nested arrays with shorter or empty arrays", () => {
  const source = {
    settings: { names: [{ keep: true }, { remove: true }] },
    cleared: [1, 2],
  };
  const update = { settings: { names: [{ added: true }] }, cleared: [] };

  assertSame(main(source, update, { arrayStrategy: "replace" }), source);
  assertJsonEqual(source, {
    settings: { names: [{ added: true }] },
    cleared: [],
  });
});

Deno.test("optionally replaces top-level arrays without changing source identity", () => {
  const source = [1, 2, 3];
  const update = [4];

  assertSame(main(source, update, { arrayStrategy: "replace" }), source);
  assertJsonEqual(source, [4]);
  assertJsonEqual(update, [4]);
  assertSame(main(source, source, { arrayStrategy: "replace" }), source);
  assertJsonEqual(source, [4]);
  assertJsonEqual(main(source, [], { arrayStrategy: "replace" }), []);
});

Deno.test("optionally returns an independent copy of both input trees", () => {
  const source = Object.freeze({
    unchanged: Object.freeze({ count: 1 }),
    shared: Object.freeze({ a: 1 }),
  });
  const update = Object.freeze({
    shared: Object.freeze({ b: 2 }),
    added: Object.freeze({ list: Object.freeze([10, 20]) }),
  });

  const result = main(source, update, { immutable: true }) as {
    unchanged: { count: number };
    shared: { a: number; b: number };
    added: { list: number[] };
  };
  assertSame(result === source, false);
  assertJsonEqual(result, {
    unchanged: { count: 1 },
    shared: { a: 1, b: 2 },
    added: { list: [10, 20] },
  });
  result.unchanged.count = 2;
  result.shared.a = 3;
  result.added.list.push(30);
  assertJsonEqual(source, { unchanged: { count: 1 }, shared: { a: 1 } });
  assertJsonEqual(update, { shared: { b: 2 }, added: { list: [10, 20] } });
});

Deno.test("combines immutable and replace options for top-level arrays", () => {
  const source = Object.freeze(["keep", "original"]);
  const update = Object.freeze([{ value: "new" }]);

  const result = main(source, update, {
    immutable: true,
    arrayStrategy: "replace",
  }) as { value: string }[];

  assertJsonEqual(result, [{ value: "new" }]);
  result[0].value = "edited";
  assertJsonEqual(source, ["keep", "original"]);
  assertJsonEqual(update, [{ value: "new" }]);
});

Deno.test("rejects incompatible roots and unknown array strategies", () => {
  assertTypeError(() => main([], {}));
  assertTypeError(() => main({}, null as unknown as object));
  assertTypeError(() => main(4 as unknown as object, {}));
  assertTypeError(() => main({}, {}, { arrayStrategy: "append" as "merge" }));
});

Deno.test("merge deeply nested objects in place", () => {
  const leaf = { kept: true };
  const nodes: object[] = [leaf];
  let update: object = { added: true };
  for (let i = 0; i < 20_000; i++) {
    nodes.push({ x: nodes[i] });
    update = { x: update };
  }

  let result = main(nodes[nodes.length - 1], update);
  for (let i = nodes.length - 1; i > 0; i--) {
    assertSame(result, nodes[i]);
    result = (result as { x: object }).x;
  }
  assertSame(result, leaf);
  assertJsonEqual(result, { kept: true, added: true });
});
