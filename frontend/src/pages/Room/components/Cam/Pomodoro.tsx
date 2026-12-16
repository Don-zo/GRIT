import { useEffect, useState } from "react";
import { pomodoroNow, type PomodoroSnapshot } from "@/utils/timerSync";

type PomodoroProps = {
  studyMinutes: number;
  breakMinutes: number;
  repeat: number;
  size?: number;
  strokeWidth?: number;
  className?: string;
  timer?: PomodoroSnapshot;
};

const Pomodoro = ({
  studyMinutes,
  breakMinutes,
  repeat,
  size = 200,
  strokeWidth,
  className = "",
  timer,
}: PomodoroProps) => {
  const [, forceTick] = useState(0);
  const calculatedStrokeWidth = strokeWidth ?? size * 0.15;
  const studySeconds = Math.max(studyMinutes, 0) * 60;
  const breakSeconds = Math.max(breakMinutes, 0) * 60;
  const totalRepeats = Math.max(repeat, 1);
  const currentRepeat = timer?.currentRound ?? 1;
  const now = timer ? pomodoroNow(timer) : 0;
  const running = !!timer && timer.status !== "PAUSED";
  const focusExpired = running && timer.focusEndsAt && timer.breakEndsAt &&
    Date.parse(timer.focusEndsAt) <= now;
  const isStudy = !timer || (timer.phase === "FOCUS" && !focusExpired);
  const endsAt = isStudy ? timer?.focusEndsAt : timer?.breakEndsAt;
  const remainingExact = !timer
    ? studySeconds
    : endsAt ? Math.max(0, Date.parse(endsAt) - now) / 1000 : 0;
  const remaining = Math.ceil(remainingExact);

  useEffect(() => {
    if (!running) return;
    const interval = window.setInterval(() => forceTick((t) => t + 1), 100);
    return () => window.clearInterval(interval);
  }, [running]);

  const radius = (size - calculatedStrokeWidth) / 2;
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
          width={size * 0.8}
          height={size * 0.8}
          viewBox={`0 0 ${size} ${size}`}
        >
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke="#353535"
            strokeWidth={calculatedStrokeWidth}
            fill="none"
          />

          {progressVisibleLen > 0 && (
            <circle
              cx={size / 2}
              cy={size / 2}
              r={radius}
              stroke={progressColor}
              strokeWidth={calculatedStrokeWidth}
              fill="none"
              strokeLinecap="butt"
              strokeDasharray={`${progressVisibleLen} ${circumference}`}
              transform={`rotate(${progressAngle} ${size / 2} ${size / 2})`}
            />
          )}
        </svg>

        <div className="absolute flex flex-col items-center">
          {!isStudy && (
            <span
              className="text-[#555555] mb-1"
              style={{ fontSize: `${size * 0.07}px` }}
            >
              쉬는시간
            </span>
          )}
          <span
            className="text-white font-semibold tracking-wide"
            style={{ fontSize: `${size * 0.14}px` }}
          >
            {formatTime(remaining)}
          </span>
          <span
            className="mt-1 leading-none text-gray-400"
            style={{ fontSize: `${size * 0.05}px` }}
          >
            {currentRepeat} / {totalRepeats}
          </span>
        </div>
      </div>
    </div>
  );
};

export default Pomodoro;
