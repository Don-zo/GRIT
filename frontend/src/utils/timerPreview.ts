import type { StartPomodoroRequest } from "@/apis/domains/pomodoro/type";
import { phaseRemainingMs, type PomodoroSnapshot, type StudySnapshot } from "./timerSync.ts";
import { getDisplayedStudySeconds } from "./studyTime.ts";

// A preview has no server timestamp and cannot be stored as a server snapshot.
export type PomodoroPreview = Pick<PomodoroSnapshot,
  "status" | "phase" | "currentRound" | "totalRounds" | "focusMinutes" | "breakMinutes"
> & { clickedAt: number; remainingMs: number };
export type PomodoroDisplay = (PomodoroSnapshot & { ceilingMs?: number }) | PomodoroPreview;
export type PomodoroAction = StartPomodoroRequest | "pause" | "resume" | "stop";

export function displayRemainingMs(timer: PomodoroDisplay, now = performance.now()) {
  if (!("clickedAt" in timer)) {
    return Math.min(timer.ceilingMs ?? Infinity, phaseRemainingMs(timer));
  }
  const elapsed = timer.status === "PAUSED" ? 0 : now - timer.clickedAt;
  return Math.max(0, timer.remainingMs - elapsed);
}

export function previewPomodoro(
  current: PomodoroDisplay | undefined,
  action: PomodoroAction,
  clickedAt: number,
): PomodoroPreview | undefined {
  if (typeof action === "object") {
    return {
      ...action, clickedAt, status: "RUNNING", phase: "FOCUS", currentRound: 1,
      breakMinutes: 60 - action.focusMinutes,
      remainingMs: action.focusMinutes * 60000,
    };
  }
  if (!current) return undefined;
  const { phase, currentRound, totalRounds, focusMinutes, breakMinutes } = current;
  const round = { clickedAt, currentRound, totalRounds, focusMinutes, breakMinutes };
  if (action === "stop") {
    return { ...round, status: "IDLE", phase: null, remainingMs: 0 };
  }
  return {
    ...round, phase,
    status: action === "pause" ? "PAUSED" : phase === "FOCUS" ? "RUNNING" : "BREAK",
    remainingMs: displayRemainingMs(current, clickedAt),
  };
}

export function previewStudy(current: StudySnapshot, running: boolean, now: number): StudySnapshot {
  if (current.running === running) return current;
  return {
    ...current,
    currentWeekStudyTimeSeconds: getDisplayedStudySeconds(current, now, current.receivedAt),
    running,
    receivedAt: now,
  };
}

// Hold only the displayed value while the confirmed clock catches up.
// A new session or phase must never inherit the previous bound.
export function confirmedDisplay(
  timer: PomodoroSnapshot | undefined,
  bound?: { deadline: string | null; ceilingMs: number },
): PomodoroDisplay | undefined {
  if (!timer || !bound || timer.status !== "RUNNING" || !timer.focusEndsAt ||
      timer.focusEndsAt !== bound.deadline) return timer;
  return { ...timer, ceilingMs: bound.ceilingMs };
}
