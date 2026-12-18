import assert from "node:assert/strict";
import test from "node:test";
import { clean, hydrate, validateComponents } from "./component-tree.js";

test("payload cleaning preserves invalid rows for preflight reporting", () => {
  assert.deepEqual(clean([{ id: "empty", type: 1, components: [] }]), [{ type: 1, components: [] }]);
});

test("hydrate preserves an invalid saved row so the editor can locate it", () => {
  let nextId = 0;
  const components = hydrate([
    { type: 1, components: [] },
    { type: 17, components: [{ type: 1, components: [] }, { type: 10, content: "Keep" }] },
  ], () => `node-${++nextId}`);

  assert.deepEqual(components.map(({ type }) => type), [1, 17]);
  assert.deepEqual(components[0].components, []);
});

test("preflight reports the exact path and count for empty action rows", () => {
  const issues = validateComponents([
    { type: 17, components: [{ id: "empty-row", type: 1, components: [] }] },
  ]);
  assert.deepEqual(issues, [{
    componentId: "empty-row",
    path: "components[0].components[0].components",
    message: "Action Row must contain between 1 and 5 components (received 0).",
  }]);
});
