import assert from "node:assert/strict";
import test from "node:test";
import { readStatus, resolveRemoteStatus, STATUS_OPTIONS } from "../src/utils/roomStatus.ts";

test("remote code-only status keeps its start across media updates until changed or cleared", () => {
  const first = resolveRemoteStatus("RESTING", "", 1000);
  assert.equal(first, "RESTING@@1000");
  assert.equal(resolveRemoteStatus("RESTING", first, 61000), first);
  assert.equal(resolveRemoteStatus("STUDYING", first, 61000), "STUDYING@@61000");
  assert.equal(resolveRemoteStatus("", first, 61000), "");
});

test("server timestamps override the observed start and preserve the return time", () => {
  const message = readStatus({ "grit.status": "RESTING@61000@1000" });
  assert.equal(resolveRemoteStatus(message, "RESTING@@2000", 3000), "RESTING@61000@1000");
  assert.equal(resolveRemoteStatus("RESTING@61000", "", 2000), "RESTING@61000@2000");
});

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
