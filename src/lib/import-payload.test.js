import assert from "node:assert/strict";
import test from "node:test";
import { parseImportedPayload } from "./import-payload.js";

test("imports Discord message payloads and bare component arrays", () => {
  const message = parseImportedPayload(JSON.stringify({
    flags: 32768,
    components: [{ type: 10, content: "Hello" }],
  }));
  assert.equal(message.mode, "message");
  assert.deepEqual(message.components, [{ type: 10, content: "Hello" }]);

  const components = parseImportedPayload('[{"type":10,"content":"Hello"}]');
  assert.equal(components.mode, null);
  assert.deepEqual(components.components, [{ type: 10, content: "Hello" }]);
});

test("imports Discord modal callback payloads", () => {
  const modal = parseImportedPayload(JSON.stringify({
    type: 9,
    data: {
      title: "Feedback",
      custom_id: "feedback",
      components: [{ type: 18, label: "Answer", component: { type: 4, custom_id: "answer" } }],
    },
  }));
  assert.equal(modal.mode, "modal");
  assert.deepEqual(modal.modalMeta, { title: "Feedback", custom_id: "feedback" });
  assert.equal(modal.components[0].component.type, 4);
});

test("imports a single component and rejects unsupported payload shapes", () => {
  assert.deepEqual(parseImportedPayload('{"type":10,"content":"Hello"}').components, [
    { type: 10, content: "Hello" },
  ]);
  assert.throws(() => parseImportedPayload("{invalid"), SyntaxError);
  assert.throws(() => parseImportedPayload('{"components":[{"content":"Missing type"}]}'), /integer type/);
});
