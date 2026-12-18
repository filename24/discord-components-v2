import assert from "node:assert/strict";
import test from "node:test";
import { runInNewContext } from "node:vm";
import { serializePayload } from "./code.js";

test("generated discord.js send code returns REST results and propagates REST errors", async () => {
  const payload = { flags: 32768, components: [] };
  const generatedCode = serializePayload(payload, "message", "javascript");
  const sendMessage = runInNewContext(
    `${generatedCode}\nsendMessage;`,
    {
      require: () => ({ Routes: { channelMessages: (id) => `/channels/${id}/messages` } }),
    },
  );
  const response = { id: "message-id" };
  const channel = {
    id: "channel-id",
    client: { rest: { post: async (route, options) => {
      assert.equal(route, "/channels/channel-id/messages");
      assert.equal(JSON.stringify(options), JSON.stringify({ body: payload }));
      return response;
    } } },
  };

  assert.equal(await sendMessage(channel), response);
  const apiError = new Error("Invalid Form Body");
  channel.client.rest.post = async () => { throw apiError; };
  await assert.rejects(sendMessage(channel), (error) => error === apiError);
  assert.doesNotMatch(generatedCode, /catch\s*\(/);
});
