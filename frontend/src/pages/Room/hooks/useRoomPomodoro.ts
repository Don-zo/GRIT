import { pomodoroNow } from "@/utils/timerSync";
import { useCallback, useEffect, useRef } from "react";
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

  const { mutate: startPomodoro, isPending: isStartingPomodoro } =
    useStartPomodoro(groupCode);
  const { mutate: pausePomodoro, isPending: isPausingPomodoro } =
    usePausePomodoro(groupCode);
  const { mutate: resumePomodoro, isPending: isResumingPomodoro } =
    useResumePomodoro(groupCode);
  const { mutate: stopPomodoro, isPending: isStoppingPomodoro } =
    useStopPomodoro(groupCode);

  useEffect(() => {
    if (!pomodoroStatus || !groupCode) return;

    const { status, phase, focusEndsAt, breakEndsAt } =
      pomodoroStatus;

    const isCounting = status === "RUNNING" || status === "BREAK";
    if (!isCounting) return;

    const endsAt = phase === "FOCUS" ? focusEndsAt : breakEndsAt;
    if (!endsAt) return;

    const delayMs =
      Math.max(0, Date.parse(endsAt) - pomodoroNow(pomodoroStatus)) +
      PHASE_BOUNDARY_BUFFER_MS;

    const timer = setTimeout(() => {
      if (phase === "FOCUS" && breakEndsAt && Date.parse(breakEndsAt) > pomodoroNow(pomodoroStatus)) {
        queryClient.setQueryData(QUERY_KEYS.pomodoro.status(groupCode), {
          ...pomodoroStatus,
          status: "BREAK",
          phase: "BREAK",
          serverNow: endsAt,
        });
      }
      void refetchPomodoroStatus();
    }, delayMs);

    return () => clearTimeout(timer);
  }, [groupCode, pomodoroStatus, queryClient, refetchPomodoroStatus]);

  const applyLiveKitSync = useCallback(
    (data: unknown): boolean => {
      if (!isLiveKitPomodoroSyncMessage(data) || !groupCode) return false;

      const next = toPomodoroStatusResponse(data.timer);

      queryClient.setQueryData(QUERY_KEYS.pomodoro.status(groupCode), next);
      return true;
    },
    [groupCode, queryClient],
  );

  const handleStart = useCallback(
    (body: StartPomodoroRequest) => {
      if (!groupCode) return;
      startPomodoro(body);
    },
    [groupCode, startPomodoro],
  );

  const handlePause = useCallback(() => {
    if (!groupCode) return;

    pausePomodoro(undefined, {
      onError: () => {
        void refetchPomodoroStatus();
      },
    });
  }, [groupCode, pausePomodoro, refetchPomodoroStatus]);

  const handleResume = useCallback(() => {
    if (!groupCode) return;

    resumePomodoro(undefined, {
      onError: () => {
        void refetchPomodoroStatus();
      },
    });
  }, [groupCode, refetchPomodoroStatus, resumePomodoro]);

  const handleStop = useCallback(() => {
    if (!groupCode) return;
    stopPomodoro();
  }, [groupCode, stopPomodoro]);

  return {
    pomodoroStatus,
    isStartingPomodoro,
    isPausingPomodoro,
    isResumingPomodoro,
    isStoppingPomodoro,
    applyLiveKitSync,
    handleStart,
    handlePause,
    handleResume,
    handleStop,
  };
}
