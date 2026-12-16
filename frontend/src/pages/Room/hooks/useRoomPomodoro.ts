import { confirmedDisplay, displayRemainingMs, previewPomodoro, type PomodoroAction, type PomodoroPreview } from "@/utils/timerPreview";
import { normalizeStartPomodoroRequest } from "@/apis/domains/pomodoro/type";
import { hasValidPomodoroTimes, phaseRemainingMs } from "@/utils/timerSync";
import { useCallback, useEffect, useRef, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  isLiveKitPomodoroSyncMessage,
  toPomodoroStatusResponse,
} from "@/apis/domains/livekit/pomodoroSync";
import type {
  PomodoroPhase,
  StartPomodoroRequest,
} from "@/apis/domains/pomodoro/type";
import { QUERY_KEYS } from "@/apis/constants/queryKeys";
import { usePomodoroStatus } from "@/hooks/usePomodoroStatus";
import { useStartPomodoro } from "@/hooks/useStartPomodoro";
import { usePausePomodoro } from "@/hooks/usePausePomodoro";
import { useResumePomodoro } from "@/hooks/useResumePomodoro";
import { useStopPomodoro } from "@/hooks/useStopPomodoro";

const PHASE_BOUNDARY_BUFFER_MS = 50;

export function useRoomPomodoro(groupCode: string | undefined) {
  const queryClient = useQueryClient();

  const { data: pomodoroStatus, refetch: refetchPomodoroStatus } =
    usePomodoroStatus({
      groupCode,
      enabled: !!groupCode,
    });

  const previousPhaseRef = useRef<PomodoroPhase>(null);

  useEffect(() => {
    previousPhaseRef.current = null;
  }, [groupCode]);

  useEffect(() => {
    if (!pomodoroStatus) return;

    if (
      previousPhaseRef.current === "FOCUS" &&
      pomodoroStatus.phase === "BREAK"
    ) {
      toast.success("공부 시간이 끝났어요! 잠시 쉬어가세요.", {
        duration: 4000,
      });
    }

    previousPhaseRef.current = pomodoroStatus.phase;
  }, [pomodoroStatus]);

  const { mutateAsync: startPomodoro, isPending: isStartingPomodoro } =
    useStartPomodoro(groupCode);
  const { mutateAsync: pausePomodoro, isPending: isPausingPomodoro } =
    usePausePomodoro(groupCode);
  const { mutateAsync: resumePomodoro, isPending: isResumingPomodoro } =
    useResumePomodoro(groupCode);
  const { mutateAsync: stopPomodoro, isPending: isStoppingPomodoro } =
    useStopPomodoro(groupCode);

  useEffect(() => {
    if (!pomodoroStatus || !groupCode) return;

    const { status } = pomodoroStatus;
    if (status !== "RUNNING" && status !== "BREAK") return;

    const timer = setTimeout(() => {
      void refetchPomodoroStatus();
    }, phaseRemainingMs(pomodoroStatus) + PHASE_BOUNDARY_BUFFER_MS);

    return () => clearTimeout(timer);
  }, [groupCode, pomodoroStatus, refetchPomodoroStatus]);

  const applyLiveKitSync = useCallback(
    (data: unknown): boolean => {
      if (!isLiveKitPomodoroSyncMessage(data) || !groupCode) return false;

      const next = toPomodoroStatusResponse(data.timer);
      if (!hasValidPomodoroTimes(next)) return false;

      queryClient.setQueryData(QUERY_KEYS.pomodoro.status(groupCode), next);
      return true;
    },
    [groupCode, queryClient],
  );

  const [pending, setPending] = useState<{
    groupCode: string;
    preview: PomodoroPreview;
  }>();
  const preview = pending?.groupCode === groupCode ? pending?.preview : undefined;
  const [bound, setBound] = useState<{ deadline: string | null; ceilingMs: number }>();
  const displayStatus = preview ?? confirmedDisplay(pomodoroStatus, bound);

  const submit = async (action: PomodoroAction) => {
    if (!groupCode) return;
    const next = previewPomodoro(displayStatus, action, performance.now());
    if (!next) return;
    setPending({ groupCode, preview: next });
    try {
      const result = await (typeof action === "object" ? startPomodoro(action)
        : action === "pause" ? pausePomodoro()
        : action === "resume" ? resumePomodoro()
        : stopPomodoro());
      setBound(result.status === "RUNNING" && next.status === "RUNNING"
        ? { deadline: result.focusEndsAt, ceilingMs: displayRemainingMs(next) }
        : undefined);
    } catch {
      toast.error("뽀모도로 변경에 실패했어요. 상태를 다시 확인합니다.");
      void refetchPomodoroStatus();
    } finally {
      // Earlier responses must not clear a more recent click.
      setPending((current) => current?.preview === next ? undefined : current);
    }
  };

  return {
    pomodoroStatus,
    displayStatus,
    preview,
    isStartingPomodoro,
    isPausingPomodoro,
    isResumingPomodoro,
    isStoppingPomodoro,
    applyLiveKitSync,
    handleStart: (body: StartPomodoroRequest) => void submit(normalizeStartPomodoroRequest(body)),
    handlePause: () => void submit("pause"),
    handleResume: () => void submit("resume"),
    handleStop: () => void submit("stop"),
  };
}
