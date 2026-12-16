import Pomodoro from "@/pages/Room/components/Cam/Pomodoro";
import type { PomodoroDisplay } from "@/utils/timerPreview";

const DEFAULT_FOCUS_MINUTES = 45;
const DEFAULT_BREAK_MINUTES = 15;
const DEFAULT_TOTAL_ROUNDS = 1;

type RoomPomodoroProps = {
  pomodoroStatus: PomodoroDisplay | undefined;
};

export default function RoomPomodoro({ pomodoroStatus }: RoomPomodoroProps) {
  const isRunning =
    pomodoroStatus?.status === "RUNNING" ||
    pomodoroStatus?.status === "BREAK" ||
    pomodoroStatus?.status === "PAUSED";

  return (
    <Pomodoro
      studyMinutes={
        isRunning
          ? (pomodoroStatus?.focusMinutes ?? DEFAULT_FOCUS_MINUTES)
          : DEFAULT_FOCUS_MINUTES
      }
      breakMinutes={
        isRunning
          ? (pomodoroStatus?.breakMinutes ?? DEFAULT_BREAK_MINUTES)
          : DEFAULT_BREAK_MINUTES
      }
      repeat={
        isRunning
          ? (pomodoroStatus?.totalRounds ?? DEFAULT_TOTAL_ROUNDS)
          : DEFAULT_TOTAL_ROUNDS
      }
      timer={isRunning ? pomodoroStatus : undefined}
    />
  );
}
