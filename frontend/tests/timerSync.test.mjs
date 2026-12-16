import test from "node:test";
import assert from "node:assert/strict";
import { QueryClient } from "@tanstack/react-query";
import { getDisplayedStudySeconds } from "../src/utils/studyTime.ts";
import { mergeStudyTimes, mergePomodoro, pomodoroNow } from "../src/utils/timerSync.ts";

const iso = ms => new Date(ms).toISOString();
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
  const timer = mergePomodoro(undefined, {status:"RUNNING", serverNow:iso(0)});
  now += 2500;
  const [next] = mergeStudyTimes(study, [{...member, serverNow:iso(601000), currentWeekStudyTimeSeconds:4201}]);
  assert.equal(getDisplayedStudySeconds(next, now, next.receivedAt), 4202);
  const updated = mergePomodoro(timer, {status:"RUNNING", serverNow:iso(1000)});
  assert.equal(pomodoroNow(updated), 2500);
  assert.equal(mergePomodoro(updated, {status:"PAUSED", serverNow:iso(500)}), updated);
});

test("paused deadline advances by whole seconds on the server", () => {
  const timer = {status:"PAUSED", pausedAt:iso(1200), serverNow:iso(1200)};
  const later = {...timer, serverNow:iso(4900)};
  assert.equal(60000 - pomodoroNow(timer), 63000 - pomodoroNow(later));
});
