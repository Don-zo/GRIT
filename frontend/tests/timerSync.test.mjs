import test from "node:test";
import assert from "node:assert/strict";
import { QueryClient } from "@tanstack/react-query";
import { getDisplayedStudySeconds } from "../src/utils/studyTime.ts";
import { mergeStudyTimes, mergePomodoro, phaseRemainingMs, pomodoroNow } from "../src/utils/timerSync.ts";

const iso = ms => new Date(ms).toISOString();
const focus = {
  status: "RUNNING", phase: "FOCUS", serverNow: iso(0),
  focusEndsAt: iso(60000), breakEndsAt: iso(120000),
};
const member = {
  memberId: 1, running: true, lastStartedAt: iso(0),
  serverNow: iso(600000), currentWeekStudyTimeSeconds: 4200,
};

test("server total includes ten minutes of active study", () => {
  assert.equal(getDisplayedStudySeconds(member), 4200);
  assert.equal(getDisplayedStudySeconds(member, 3500, 1000), 4202);
  assert.equal(getDisplayedStudySeconds({...member, running: false}, 3500, 1000), 4200);
});

test("late list response cannot overwrite a pause received via LiveKit", async () => {
  const client = new QueryClient();
  const queryKey = ["study"];
  const pending = client.fetchQuery({queryKey, structuralSharing: mergeStudyTimes, queryFn: async () => [member]});
  client.setQueryData(queryKey, [{...member, running: false, serverNow: iso(601000)}]);
  await pending;
  assert.equal(client.getQueryData(queryKey)[0].running, false);
  client.clear();
});

test("slower refresh does not rewind either running clock", t => {
  let now = 1000;
  t.mock.method(performance, "now", () => now);
  const study = mergeStudyTimes(undefined, [member]);
  const timer = mergePomodoro(undefined, focus);
  now += 2500;
  const [next] = mergeStudyTimes(study, [{...member, serverNow:iso(601000), currentWeekStudyTimeSeconds:4201}]);
  assert.equal(getDisplayedStudySeconds(next, now, next.receivedAt), 4202);
  const updated = mergePomodoro(timer, {...focus, serverNow:iso(1000)});
  assert.equal(pomodoroNow(updated), 2500);
  assert.equal(mergePomodoro(updated, {...focus, status:"PAUSED", pausedAt:iso(500), serverNow:iso(500)}), updated);
});

test("paused deadline advances by whole seconds on the server", () => {
  const timer = {status:"PAUSED", pausedAt:iso(1200), serverNow:iso(1200)};
  const later = {...timer, serverNow:iso(4900)};
  assert.equal(60000 - pomodoroNow(timer), 63000 - pomodoroNow(later));
});

test("local expiry leaves room for a delayed pause before the boundary", t => {
  let now = 0;
  t.mock.method(performance, "now", () => now);
  const timer = mergePomodoro(undefined, Object.freeze(focus));
  now = 60050;
  assert.equal(phaseRemainingMs(Object.freeze(timer)), 0);
  const paused = mergePomodoro(timer, {
    ...focus, status: "PAUSED", pausedAt: iso(59900), serverNow: iso(59900),
  });
  assert.equal(paused.status, "PAUSED");
  assert.equal(phaseRemainingMs(paused), 100);
});

test("invalid timestamps cannot replace a valid snapshot or poison recovery", () => {
  const timer = mergePomodoro(undefined, focus);
  for (const key of ["serverNow", "focusEndsAt", "breakEndsAt", "pausedAt"]) {
    const invalid = { ...focus, [key]: "invalid" };
    assert.equal(mergePomodoro(undefined, invalid), undefined);
    assert.equal(mergePomodoro(timer, invalid), timer);
  }
  const recovered = mergePomodoro({ ...timer, serverOriginMs: NaN }, focus);
  assert.ok(Number.isFinite(pomodoroNow(recovered)));
});
