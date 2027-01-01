import Pomodoro from "@/pages/Room/components/Cam/Pomodoro";
import type { PomodoroDisplay } from "@/utils/timerPreview";

const DEFAULT_FOCUS_MINUTES = 45;
const DEFAULT_BREAK_MINUTES = 15;
const DEFAULT_TOTAL_ROUNDS = 1;

type RoomPomodoroProps = {
  pomodoroStatus: PomodoroDisplay | undefined;
  isPausing: boolean;
  isResuming: boolean;
  isStopping: boolean;
  onPause: () => void;
  onResume: () => void;
  onStop: () => void;
  onOpenSettings: () => void;
};

export default function RoomPomodoro({
  pomodoroStatus,
  isPausing,
  isResuming,
  isStopping,
  onPause,
  onResume,
  onStop,
  onOpenSettings,
}: RoomPomodoroProps) {
  const status = pomodoroStatus?.status;
  const isActive =
    status === "RUNNING" || status === "BREAK" || status === "PAUSED";

  return (
    <Pomodoro
      key={isActive ? "active" : "idle"}
      studyMinutes={pomodoroStatus?.focusMinutes ?? DEFAULT_FOCUS_MINUTES}
      breakMinutes={pomodoroStatus?.breakMinutes ?? DEFAULT_BREAK_MINUTES}
      repeat={pomodoroStatus?.totalRounds ?? DEFAULT_TOTAL_ROUNDS}
      timer={isActive ? pomodoroStatus : undefined}
      isPausing={isPausing}
      isResuming={isResuming}
      isStopping={isStopping}
      onPause={onPause}
      onResume={onResume}
      onStop={onStop}
      onOpenSettings={onOpenSettings}
    />
  );
}
