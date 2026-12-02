import assert from "node:assert/strict";
import test from "node:test";
import { sanitizeEvent } from "../src/sentryEvent.ts";

test("removes private data while preserving sourcemap coordinates and debug IDs", () => {
  globalThis.location = new URL("https://example.org");
  const file = "https://example.org/assets/index-abc.js";
  const url = file + "?code=private#private";
  const result = sanitizeEvent({
    request: { url }, user: { id: "private" }, breadcrumbs: [{ message: "private" }],
    exception: { values: [{
      type: "TypeError", value: "private",
      stacktrace: { frames: [
        { filename: url, lineno: 12, colno: 34, vars: { token: "private" } },
        { filename: "/rooms/private" },
      ] },
    }] },
    debug_meta: { images: [{ type: "sourcemap", code_file: url, debug_id: "abc" }] },
  });
  assert.doesNotMatch(JSON.stringify(result), /private/);
  const [frame] = result.exception.values[0].stacktrace.frames;
  assert.deepEqual([frame.filename, frame.lineno, frame.colno], [file, 12, 34]);
  assert.equal(result.debug_meta.images[0].code_file, file);
  assert.equal(result.debug_meta.images[0].debug_id, "abc");
  assert.equal(sanitizeEvent({ message: "private" }), null);
});
