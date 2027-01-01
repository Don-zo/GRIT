import { useEffect, useState } from "react";
import { displayRemainingMs, type PomodoroDisplay } from "@/utils/timerPreview";

const VIEW_BOX_SIZE = 200;

type PomodoroProps = {
  studyMinutes: number;
  breakMinutes: number;
  repeat: number;
  size?: string;
  strokeWidth?: number;
  className?: string;
  timer?: PomodoroDisplay;
};

const Pomodoro = ({
  studyMinutes,
  breakMinutes,
  repeat,
  size = "var(--pomodoro-size, 200px)",
  strokeWidth = VIEW_BOX_SIZE * 0.15,
  className = "",
  timer,
}: PomodoroProps) => {
  const [, forceTick] = useState(0);
  const studySeconds = Math.max(studyMinutes, 0) * 60;
  const breakSeconds = Math.max(breakMinutes, 0) * 60;
  const totalRepeats = Math.max(repeat, 1);
  const currentRepeat = timer?.currentRound ?? 1;
  const running = !!timer && timer.status !== "PAUSED";
  const isStudy = !timer || timer.phase === "FOCUS";
  const remainingExact = timer ? displayRemainingMs(timer) / 1000 : studySeconds;
  const remaining = Math.ceil(remainingExact);

  useEffect(() => {
    if (!running) return;
    const interval = window.setInterval(() => forceTick((t) => t + 1), 100);
    return () => window.clearInterval(interval);
  }, [running]);

  const radius = (VIEW_BOX_SIZE - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;

  const activePhaseSeconds = isStudy ? studySeconds : breakSeconds;
  const remainingRatio =
    activePhaseSeconds > 0
      ? Math.min(Math.max(remainingExact / activePhaseSeconds, 0), 1)
      : 0;
  const progressVisibleLen = circumference * remainingRatio;
  const progressColor = isStudy ? "#A43F3D" : "#555555";
  const progressAngle = -90;

  const formatTime = (s: number) => {
    const m = Math.floor(s / 60);
    const ss = s % 60;
    return `${String(m).padStart(2, "0")}:${String(ss).padStart(2, "0")}`;
  };

  return (
    <div
      className={`inline-flex items-center justify-center ${className}`}
      style={{ width: size, height: size }}
    >
      <div
        className="relative flex items-center justify-center rounded-full"
        style={{
          width: size,
          height: size,
          backgroundColor: "#1C1E27",
        }}
      >
        <svg
          className="h-4/5 w-4/5"
          viewBox={`0 0 ${VIEW_BOX_SIZE} ${VIEW_BOX_SIZE}`}
        >
          <circle
            cx={VIEW_BOX_SIZE / 2}
            cy={VIEW_BOX_SIZE / 2}
            r={radius}
            stroke="#353535"
            strokeWidth={strokeWidth}
            fill="none"
          />

          {progressVisibleLen > 0 && (
            <circle
              cx={VIEW_BOX_SIZE / 2}
              cy={VIEW_BOX_SIZE / 2}
              r={radius}
              stroke={progressColor}
              strokeWidth={strokeWidth}
              fill="none"
              strokeLinecap="butt"
              strokeDasharray={`${progressVisibleLen} ${circumference}`}
              transform={`rotate(${progressAngle} ${VIEW_BOX_SIZE / 2} ${VIEW_BOX_SIZE / 2})`}
            />
          )}
        </svg>

        <div className="absolute flex flex-col items-center">
          {!isStudy && (
            <span
              className="text-[#555555] mb-1"
              style={{ fontSize: `max(10px, calc(${size} * 0.07))` }}
            >
              쉬는시간
            </span>
          )}
          <span
            className="text-white font-semibold tracking-wide"
            style={{ fontSize: `calc(${size} * 0.14)` }}
          >
            {formatTime(remaining)}
          </span>
          <span
            className="mt-1 leading-none text-gray-400"
            style={{ fontSize: `max(10px, calc(${size} * 0.05))` }}
          >
            {currentRepeat} / {totalRepeats}
          </span>
        </div>
      </div>
    </div>
  );
};

export default Pomodoro;
