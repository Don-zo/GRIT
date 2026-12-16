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

export function mergePomodoro(oldData: unknown, newData: unknown): PomodoroSnapshot {
  const prev = oldData as PomodoroSnapshot | undefined;
  const next = newData as PomodoroStatusResponse;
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
