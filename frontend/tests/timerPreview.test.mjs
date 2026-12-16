import test from "node:test";
import assert from "node:assert/strict";
import {
  previewStudy, previewPomodoro, confirmedDisplay, displayRemainingMs,
} from "../src/utils/timerPreview.ts";
import { getDisplayedStudySeconds } from "../src/utils/studyTime.ts";

test("study toggle updates the view immediately and keeps the confirmed total for rollback", () => {
  const member = Object.freeze({ running: false, currentWeekStudyTimeSeconds: 120 });
  const running = previewStudy(member, true, 1000);
  assert.equal(running.running, true);
  const paused = previewStudy(running, false, 3400);
  assert.equal(paused.running, false);
  assert.equal(getDisplayedStudySeconds(paused, 5000, paused.receivedAt), 122);
  assert.equal(member.currentWeekStudyTimeSeconds, 120);
  assert.equal(member.running, false);
});

test("start, pause, resume and stop work before an HTTP response", () => {
  const start = previewPomodoro(undefined, {focusMinutes: 45, totalRounds: 2}, 100);
  assert.equal(start.status, "RUNNING");
  assert.equal("serverNow" in start, false);
  const pause = previewPomodoro(start, "pause", 1350);
  assert.equal(displayRemainingMs(pause, 8000), 2700000 - 1250);
  const resume = previewPomodoro(pause, "resume", 8000);
  assert.equal(displayRemainingMs(resume, 9000), 2700000 - 2250);
  assert.equal(previewPomodoro(resume, "stop", 9100).status, "IDLE");
});

test("slow confirmation holds the countdown until catch-up without affecting a new round", t => {
  let now = 0;
  t.mock.method(performance, "now", () => now);
  const timer = Object.freeze({
    status: "RUNNING", phase: "FOCUS", serverOriginMs: 0,
    serverNow: new Date(0).toISOString(), focusEndsAt: new Date(60000).toISOString(),
  });
  const bound = {deadline: timer.focusEndsAt, ceilingMs: 58000};
  const view = confirmedDisplay(timer, bound);
  assert.equal(displayRemainingMs(view), 58000);
  now = 3100;
  assert.equal(displayRemainingMs(view), 56900);
  const next = {...timer, focusEndsAt: new Date(3660000).toISOString()};
  assert.equal(confirmedDisplay(next, bound), next);
  assert.equal(displayRemainingMs(timer), 56900);
});
