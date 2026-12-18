import assert from "node:assert/strict";
import test from "node:test";
import { decodeShareState, encodeShareState } from "./share-state.js";

test("share state round-trips unicode content using URL-safe Base64", () => {
  const state = {
    message: [{ type: 10, content: "こんにちは 👋" }],
    modal: [],
    modalMeta: { title: "Feedback", custom_id: "feedback" },
    mode: "message",
  };
  const encoded = encodeShareState(state);

  assert.match(encoded, /^[A-Za-z0-9_-]+$/);
  assert.deepEqual(decodeShareState(encoded), state);
});

test("share state rejects malformed Base64 and invalid payload shapes", () => {
  assert.throws(() => decodeShareState("%%%"), /URL-safe Base64/);
  assert.throws(() => decodeShareState(encodeShareState({ message: [] })), /invalid shape/);
});
