import assert from "node:assert/strict";
import test from "node:test";
import { readStatus, STATUS_OPTIONS } from "../src/utils/roomStatus.ts";

test("initial and updated LiveKit attributes use the same status format", () => {
  for (const { code } of STATUS_OPTIONS) {
    assert.equal(readStatus({ "grit.status": code }), code);
  }
  assert.equal(readStatus({ "grit.status": "" }), "");
  assert.equal(readStatus({}), "");
});

test("only the eight preset statuses are displayed", () => {
  assert.equal(new Set(STATUS_OPTIONS.map(({ code }) => code)).size, 8);
  assert.equal(readStatus({ "grit.status": "회의 중" }), "");
  assert.equal(readStatus({ "grit.status": "unknown" }), "");
});
