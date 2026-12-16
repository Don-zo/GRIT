import assert from "node:assert/strict";
import test from "node:test";
import {
  getHorizontalOverflow,
  panPosition,
} from "../src/pages/Room/components/Cam/videoPan.ts";

function video(width, height, videoWidth = 1920, videoHeight = 1080) {
  return { videoWidth, videoHeight, getBoundingClientRect: () => ({ width, height }) };
}

test("mirrored cover video follows horizontal drag in screen pixels", () => {
  const overflow = getHorizontalOverflow(video(220, 180));
  assert.equal(overflow, 100);
  assert.equal(panPosition(50, 25, overflow), 75);
  assert.equal(panPosition(75, -40, overflow), 35);
});

test("both edges stop at the tile boundary and allow immediate reversal", () => {
  assert.equal(panPosition(50, -500, 200), 0);
  assert.equal(panPosition(50, 500, 200), 100);
  assert.equal(panPosition(100, -10, 200), 95);
});

test("missing metadata or no horizontal crop preserves the selected position", () => {
  for (const element of [video(100, 100, 0, 0), video(320, 180), video(400, 180)]) {
    const overflow = getHorizontalOverflow(element);
    assert.equal(overflow, 0);
    assert.equal(panPosition(75, 30, overflow), 75);
  }
});

test("drag distance adapts to each tile's current size", () => {
  const small = getHorizontalOverflow(video(220, 180));
  const large = getHorizontalOverflow(video(440, 360));
  assert.equal(panPosition(50, 20, small), 70);
  assert.equal(panPosition(50, 20, large), 60);
});
