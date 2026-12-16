import test from "node:test";
import assert from "node:assert/strict";
import {
  linkedStudyView, toggleLinkedStudy, confirmedStudyChoice, confirmedStudyFloor, studyDisplaySeconds,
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

test("manual pause during Pomodoro start wins on confirmation and stays scoped to that action", () => {
  const source = previewPomodoro(undefined, {focusMinutes: 45, totalRounds: 1}, 100);
  const member = Object.freeze({memberId: 7, running: false, currentWeekStudyTimeSeconds: 120});
  const shown = linkedStudyView(source, member);
  assert.equal(shown.running, true);
  const manual = toggleLinkedStudy(source, shown, 300);
  assert.equal(linkedStudyView(source, member, manual).running, false);
  assert.equal(confirmedStudyChoice(manual, "focus", 7).running, false);
  assert.equal(confirmedStudyChoice(manual, "break", 7), undefined);
  assert.equal(confirmedStudyChoice(manual, "focus", 8), undefined);
  assert.equal(linkedStudyView({...source}, member, manual).running, true);
  const again = toggleLinkedStudy(source, manual.member, 400);
  assert.equal(confirmedStudyChoice(again, "focus", 7).running, true);
});

test("manual resume during a pending Pomodoro pause keeps the study clock running", () => {
  const start = previewPomodoro(undefined, {focusMinutes: 45, totalRounds: 1}, 0);
  const source = previewPomodoro(start, "pause", 2000);
  const member = {memberId: 7, running: true, currentWeekStudyTimeSeconds: 120, receivedAt: 0};
  const shown = linkedStudyView(source, member);
  assert.equal(shown.running, false);
  const manual = toggleLinkedStudy(source, shown, 2100);
  assert.equal(confirmedStudyChoice(manual, "paused", 7).running, true);
});

test("direct and linked pauses freeze the visible 02:03 while the server still shows 02:00", () => {
  const member = Object.freeze({
    memberId: 7, running: true, currentWeekStudyTimeSeconds: 120, receivedAt: 3000,
    lastStartedAt: "session", weekStartDate: "week",
  });
  const floor = {memberId: 7, startedAt: "session", week: "week", seconds: 123};
  assert.equal(studyDisplaySeconds(member, 3200, floor), 123);
  const paused = previewStudy(member, false, 3200, floor);
  assert.equal(studyDisplaySeconds(paused, 9000, floor), 123);
  const stop = {status: "IDLE", phase: null, clickedAt: 3200};
  assert.equal(linkedStudyView(stop, member, undefined, floor).currentWeekStudyTimeSeconds, 123);
  assert.equal(studyDisplaySeconds(member, 7200, floor), 124);
  assert.equal(studyDisplaySeconds({...member, lastStartedAt: "other"}, 3200, floor), 120);
  assert.equal(studyDisplaySeconds({...member, weekStartDate: "next"}, 3200, floor), 120);
});

test("a late pause keeps the visible total without adding the correction on resume", () => {
  const saved = Object.freeze({
    memberId: 7, running: false, currentWeekStudyTimeSeconds: 120,
    lastStartedAt: null, weekStartDate: "week",
  });
  const paused = {...saved, currentWeekStudyTimeSeconds: 123};
  const floor = confirmedStudyFloor(saved, paused, 4000);
  assert.equal(studyDisplaySeconds(saved, 8000, floor), 123);
  const resume = previewStudy(saved, true, 8000, floor);
  assert.equal(studyDisplaySeconds(resume, 9000, floor), 123);
  assert.equal(studyDisplaySeconds(resume, 12000, floor), 124);
  assert.equal(saved.currentWeekStudyTimeSeconds, 120);
});
