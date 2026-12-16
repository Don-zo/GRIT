import type { MemberStudyTimeResponse } from "@/apis/domains/studyTime/type";

export function formatStudySecondsAsClock(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const h = Math.floor(safe / 3600);
  const m = Math.floor((safe % 3600) / 60);
  const s = safe % 60;
  return `${h}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

export function getDisplayedStudySeconds(
  studyTime: MemberStudyTimeResponse | undefined,
  clientNowMs: number = performance.now(),
  fetchedAtMs?: number,
): number {
  if (!studyTime) return 0;

  const base = Math.max(0, studyTime.currentWeekStudyTimeSeconds);
  // The server total already includes the active session through serverNow.
  if (!studyTime.running || fetchedAtMs == null) return base;
  return base + Math.floor(Math.max(0, clientNowMs - fetchedAtMs) / 1000);
}

export function getStudyTimeProgressPercent(
  currentSeconds: number,
  goalSeconds: number | null | undefined,
): number {
  if (goalSeconds == null || goalSeconds <= 0) return 0;
  return Math.max(0, Math.min(100, (currentSeconds / goalSeconds) * 100));
}
