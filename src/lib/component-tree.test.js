import assert from "node:assert/strict";
import test from "node:test";
import { COMPONENTS, MODAL_ONLY_TYPES, MODAL_TYPES, defaultComponent, prepareForRoot } from "./catalog.js";
import { clean, hydrate, validateComponents, validateModalMetadata } from "./component-tree.js";

test("payload cleaning preserves invalid rows for preflight reporting", () => {
  assert.deepEqual(clean([{ id: "empty", type: 1, components: [] }]), [{ type: 1, components: [] }]);
});

test("hydrate assigns editor IDs to modal label components", () => {
  let nextId = 0;
  const [label] = hydrate([{
    type: 18,
    label: "Answer",
    component: { type: 4, id: 8, custom_id: "answer" },
  }], () => `editor-${++nextId}`);
  assert.equal(label.component.id, "editor-2");
  assert.equal(label.component.api_id, 8);
  assert.deepEqual(clean([label]), [{
    type: 18,
    label: "Answer",
    component: { type: 4, id: 8, custom_id: "answer" },
  }]);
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

test("API component IDs survive hydration and cleaning without replacing editor IDs", () => {
  const [component] = hydrate([{ type: 10, id: 17, content: "With an API ID" }], () => "editor-id");
  assert.equal(component.id, "editor-id");
  assert.equal(component.api_id, 17);
  assert.deepEqual(clean([component]), [{ type: 10, id: 17, content: "With an API ID" }]);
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

test("preflight rejects invalid placements and action row mixtures", () => {
  const issues = validateComponents([
    { type: 2, style: 1, label: "Go", custom_id: "go" },
    { type: 1, components: [
      { type: 2, style: 1, label: "Go", custom_id: "go_row" },
      { type: 3, custom_id: "choose", options: [{ label: "A", value: "a" }] },
    ] },
  ]);
  assert.equal(issues.length, 2);
  assert.match(issues[0].message, /not valid in this message context/);
  assert.match(issues[1].message, /Action Rows contain up to 5 buttons/);
});

test("preflight accepts premium buttons and validates button style requirements", () => {
  assert.deepEqual(validateComponents([
    { type: 1, components: [{ type: 2, style: 6, sku_id: "123456789" }] },
  ]), []);

  const issues = validateComponents([
    { type: 1, components: [{ type: 2, style: 5, label: "Open", custom_id: "open" }] },
  ]);
  assert.equal(issues.length, 1);
  assert.match(issues[0].message, /Link buttons require a URL/);
});

test("buttons can omit their label when an emoji is present", () => {
  assert.deepEqual(validateComponents([
    { type: 1, components: [{ type: 2, style: 1, custom_id: "emoji_only", label: "", emoji: { name: "🎉" } }] },
  ]), []);

  const issues = validateComponents([
    { type: 1, components: [{ type: 2, style: 1, custom_id: "empty", label: "" }] },
  ]);
  assert.ok(issues.some((issue) => /Button requires a label or emoji/.test(issue.message)));
});

test("preflight checks message component limit and nested placement rules", () => {
  const tooMany = Array.from({ length: 41 }, () => ({ type: 10, content: "x" }));
  assert.ok(validateComponents(tooMany).some((issue) => /up to 40 components/.test(issue.message)));

  const invalidNestedContainer = validateComponents([
    { type: 17, components: [{ type: 17, components: [{ type: 10, content: "Nested" }] }] },
  ]);
  assert.ok(invalidNestedContainer.some((issue) => /not valid in this container context/.test(issue.message)));
});

test("preflight enforces unique 32-bit component IDs", () => {
  const issues = validateComponents([
    { type: 10, id: 0, content: "First" },
    { type: 10, id: 0, content: "Second" },
  ]);
  assert.equal(issues.length, 1);
  assert.match(issues[0].message, /already used/);

  assert.deepEqual(validateComponents([{ type: 10, api_id: 0, content: "Zero is allowed" }]), []);
});

test("preflight requires custom IDs to be unique across nested components", () => {
  const issues = validateComponents([
    { type: 1, components: [
      { type: 2, style: 1, label: "One", custom_id: "same" },
      { type: 2, style: 2, label: "Two", custom_id: "same" },
    ] },
  ]);
  assert.equal(issues.length, 1);
  assert.match(issues[0].path, /\.custom_id$/);
});

test("preflight validates select option fields and modal input limits", () => {
  const selectIssues = validateComponents([
    { type: 1, components: [{
      type: 3,
      custom_id: "pick",
      options: [{ label: "Choice", value: "choice", emoji: { animated: true } }],
    }] },
  ]);
  assert.ok(selectIssues.some((issue) => /Emoji must include a name or emoji ID/.test(issue.message)));

  const modalIssues = validateComponents(
    Array.from({ length: 6 }, (_, index) => ({ type: 18, label: `Field ${index}`, component: { type: 4, custom_id: `field_${index}` } })),
    "components",
    "modal",
  );
  assert.ok(modalIssues.some((issue) => /up to 5 top-level components/.test(issue.message)));
});

test("modal metadata enforces Discord title and custom ID lengths", () => {
  assert.deepEqual(validateModalMetadata({ title: "Feedback", custom_id: "feedback" }), []);
  assert.equal(validateModalMetadata({ title: "", custom_id: "x".repeat(101) }).length, 2);
});

test("every catalog component has a valid default in its supported mode", () => {
  for (const mode of ["message", "modal"]) {
    for (const { type } of COMPONENTS) {
      if (mode === "message" && MODAL_ONLY_TYPES.has(type)) continue;
      if (mode === "modal" && !MODAL_TYPES.has(type)) continue;
      const component = prepareForRoot(defaultComponent(type), mode);
      assert.deepEqual(validateComponents([component], "components", mode), [], `${mode} component ${type}`);
    }
  }
});
