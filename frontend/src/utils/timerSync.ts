import type { PomodoroStatusResponse } from "@/apis/domains/pomodoro/type";
import type { GroupMemberStudyTimeResponse } from "@/apis/domains/studyTime/type";

export type StudySnapshot = GroupMemberStudyTimeResponse & {
  receivedAt?: number;
};

export type PomodoroSnapshot = PomodoroStatusResponse & {
  serverOriginMs?: number;
};

// React Query routes fetches and setQueryData (mutations and LiveKit) here.
export function mergeStudyTimes(oldData: unknown, newData: unknown) {
  const previous = oldData as StudySnapshot[] | undefined;
  const byId = new Map(previous?.map((m) => [m.memberId, m]));
  const now = performance.now();
  return (newData as StudySnapshot[]).map((next) => {
    const prev = byId.get(next.memberId);
    if (prev === next) return prev;
    if (prev && Date.parse(next.serverNow) < Date.parse(prev.serverNow)) {
      return prev;
    }

    // Keep the earliest local start estimate across delayed reads of one run.
    let receivedAt = now;
    if (prev?.running && next.running &&
        prev.receivedAt != null && prev.weekStartDate === next.weekStartDate &&
        prev.lastStartedAt === next.lastStartedAt) {
      const delta = next.currentWeekStudyTimeSeconds - prev.currentWeekStudyTimeSeconds;
      receivedAt = Math.min(now, prev.receivedAt + delta * 1000);
    }
    return { ...next, receivedAt };
  });
}

function validTime(value: unknown) {
  return typeof value === "string" && Number.isFinite(Date.parse(value));
}

export function hasValidPomodoroTimes(timer: PomodoroStatusResponse) {
  if (!validTime(timer?.serverNow)) return false;
  const { status, phase, focusEndsAt, breakEndsAt, pausedAt } = timer;
  if ([focusEndsAt, breakEndsAt, pausedAt].some(
    (value) => value != null && !validTime(value),
  )) return false;
  if (status === "IDLE" || status === "FINISHED") return true;
  if (status === "PAUSED" && !validTime(pausedAt)) return false;
  return phase === "FOCUS"
    ? validTime(focusEndsAt)
    : phase === "BREAK" && validTime(breakEndsAt);
}

export function mergePomodoro(oldData: unknown, newData: unknown) {
  const cached = oldData as PomodoroSnapshot | undefined;
  const prev = cached && hasValidPomodoroTimes(cached) &&
    (cached.serverOriginMs == null || Number.isFinite(cached.serverOriginMs))
    ? cached : undefined;
  const next = newData as PomodoroStatusResponse;
  if (!hasValidPomodoroTimes(next)) return prev;
  const serverMs = Date.parse(next.serverNow);
  if (prev && serverMs < Date.parse(prev.serverNow)) return prev;

  // A slower response must not rewind the estimated server clock.
  const origin = serverMs - performance.now();
  const counting = next.status === "RUNNING" || next.status === "BREAK";
  return {
    ...next,
    serverOriginMs: counting ? Math.max(prev?.serverOriginMs ?? origin, origin) : undefined,
  };
}

export function pomodoroNow(timer: PomodoroSnapshot) {
  const serverMs = Date.parse(timer.serverNow);
  if (timer.status === "PAUSED" && timer.pausedAt) {
    // The API advances paused deadlines by whole seconds only.
    const pausedMs = Date.parse(timer.pausedAt);
    return pausedMs + Math.floor((serverMs - pausedMs) / 1000) * 1000;
  }
  return timer.serverOriginMs == null ? serverMs : timer.serverOriginMs + performance.now();
}

// Reaching zero requests a refresh. Only the server can advance the phase.
export function phaseRemainingMs(timer: PomodoroSnapshot) {
  const endsAt = timer.phase === "FOCUS" ? timer.focusEndsAt : timer.breakEndsAt;
  return endsAt ? Math.max(0, Date.parse(endsAt) - pomodoroNow(timer)) : 0;
}
