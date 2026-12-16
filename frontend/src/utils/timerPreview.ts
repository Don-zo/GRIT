import type { StartPomodoroRequest } from "@/apis/domains/pomodoro/type";
import { phaseRemainingMs, type PomodoroSnapshot, type StudySnapshot } from "./timerSync.ts";
import { getPomodoroStudyPhase, type PomodoroStudyPhase } from "./pomodoroStudySync.ts";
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

export type StudyFloor = {
  memberId: number;
  startedAt: string | null;
  week: string;
  seconds: number;
  pausedTotal?: number;
};

export function confirmedStudyFloor(
  data: StudySnapshot, preview: StudySnapshot | undefined, now: number, previous?: StudyFloor,
): StudyFloor | undefined {
  if (!preview || data.memberId !== preview.memberId || data.running !== preview.running ||
      data.weekStartDate !== preview.weekStartDate) return undefined;
  const seconds = studyDisplaySeconds(preview, now, previous);
  if (!data.running && seconds <= data.currentWeekStudyTimeSeconds) return undefined;
  return {
    memberId: data.memberId,
    startedAt: data.lastStartedAt,
    week: data.weekStartDate,
    seconds,
    pausedTotal: data.running ? undefined : data.currentWeekStudyTimeSeconds,
  };
}

export function studyDisplaySeconds(member: StudySnapshot, now: number, floor?: StudyFloor) {
  const seconds = getDisplayedStudySeconds(member, now, member.receivedAt);
  if (!floor || member.memberId !== floor.memberId || member.lastStartedAt !== floor.startedAt ||
      member.weekStartDate !== floor.week) return seconds;
  if (floor.pausedTotal !== undefined && member.currentWeekStudyTimeSeconds !== floor.pausedTotal) {
    return seconds;
  }
  return Math.max(seconds, floor.seconds);
}

export function previewStudy(
  current: StudySnapshot,
  running: boolean,
  now: number,
  floor?: StudyFloor,
): StudySnapshot {
  if (current.running === running) return current;
  return {
    ...current,
    // Resume from the actual total. A presentation correction must not accumulate.
    currentWeekStudyTimeSeconds: running
      ? current.currentWeekStudyTimeSeconds
      : studyDisplaySeconds(current, now, floor),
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

export type LinkedStudy = {
  source: PomodoroPreview;
  member: StudySnapshot;
};

// A manual toggle belongs only to the pending Pomodoro action that was visible.
export function linkedStudyView(
  source: PomodoroPreview,
  member: StudySnapshot,
  manual: LinkedStudy | undefined,
  floor?: StudyFloor,
): StudySnapshot {
  if (manual?.source === source && manual.member.memberId === member.memberId) {
    return manual.member;
  }
  return previewStudy(member, source.status === "RUNNING", source.clickedAt, floor);
}

export function toggleLinkedStudy(
  source: PomodoroPreview, displayed: StudySnapshot, now: number, floor?: StudyFloor,
): LinkedStudy {
  return { source, member: previewStudy(displayed, !displayed.running, now, floor) };
}

export function confirmedStudyChoice(
  pending: LinkedStudy | undefined,
  phase: PomodoroStudyPhase,
  memberId: number | undefined,
) {
  if (!pending || pending.member.memberId !== memberId ||
      getPomodoroStudyPhase(pending.source) !== phase) return undefined;
  return pending.member;
}
