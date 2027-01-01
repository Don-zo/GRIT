import { useEffect, useState } from "react";
import { Pause, Play, Square } from "lucide-react";
import { displayRemainingMs, type PomodoroDisplay } from "@/utils/timerPreview";

const VIEW_BOX_SIZE = 200;
const SIZE = "var(--pomodoro-size, 200px)";
const STROKE_WIDTH = VIEW_BOX_SIZE * 0.06;
const RADIUS = (VIEW_BOX_SIZE - STROKE_WIDTH) / 2 - 1;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

const scaled = (ratio: number, min = 0) =>
  `max(${min}px, calc(${SIZE} * ${ratio}))`;

const CONTROL_STYLE = { width: scaled(0.15, 24), height: scaled(0.15, 24) };
const CONTROL_CLASS =
  "grid cursor-pointer place-items-center rounded-full text-white/70 outline-none transition-colors hover:bg-white/12 hover:text-white focus-visible:ring-2 focus-visible:ring-white disabled:cursor-wait disabled:opacity-50 [&_svg]:h-[56%] [&_svg]:w-[56%]";

type PomodoroProps = {
  studyMinutes: number;
  breakMinutes: number;
  repeat: number;
  timer?: PomodoroDisplay;
  isPausing: boolean;
  isResuming: boolean;
  isStopping: boolean;
  onPause: () => void;
  onResume: () => void;
  onStop: () => void;
  onOpenSettings: () => void;
};

const formatTime = (seconds: number) => {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
};

function Ring({ ratio, color }: { ratio: number; color: string }) {
  const center = VIEW_BOX_SIZE / 2;
  return (
    <svg
      aria-hidden
      className="h-[84%] w-[84%]"
      viewBox={`0 0 ${VIEW_BOX_SIZE} ${VIEW_BOX_SIZE}`}
      fill="none"
      strokeWidth={STROKE_WIDTH}
    >
      <circle cx={center} cy={center} r={RADIUS} stroke="rgba(255,255,255,0.08)" />
      {ratio > 0 && (
        <circle
          cx={center}
          cy={center}
          r={RADIUS}
          stroke={color}
          strokeLinecap="round"
          strokeDasharray={`${CIRCUMFERENCE * ratio} ${CIRCUMFERENCE}`}
          transform={`rotate(-90 ${center} ${center})`}
        />
      )}
    </svg>
  );
}

export default function Pomodoro({
  studyMinutes,
  breakMinutes,
  repeat,
  timer,
  isPausing,
  isResuming,
  isStopping,
  onPause,
  onResume,
  onStop,
  onOpenSettings,
}: PomodoroProps) {
  const [, forceTick] = useState(0);
  const [isConfirmingStop, setIsConfirmingStop] = useState(false);
  const isPaused = timer?.status === "PAUSED";
  const running = !!timer && !isPaused;

  useEffect(() => {
    if (!running) return;
    const interval = window.setInterval(() => forceTick((t) => t + 1), 100);
    return () => window.clearInterval(interval);
  }, [running]);

  const shellClass =
    "relative flex items-center justify-center rounded-full bg-gray-darkest";
  const shellStyle = { width: SIZE, height: SIZE };

  if (!timer) {
    return (
      <button
        type="button"
        onClick={onOpenSettings}
        aria-label="뽀모도로 설정하고 시작하기"
        className={`group/pomo cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-white ${shellClass}`}
        style={shellStyle}
      >
        <Ring ratio={0} color="" />
        <span className="absolute flex flex-col items-center gap-[6%]">
          <span
            className="grid place-items-center text-green-normal transition group-hover/pomo:scale-110"
            style={{ width: scaled(0.24), height: scaled(0.24) }}
          >
            <Play
              className="h-[80%] w-[80%] translate-x-[6%]"
              fill="currentColor"
              strokeWidth={1}
            />
          </span>
          <span
            className="font-medium text-white/80"
            style={{ fontSize: scaled(0.07, 11) }}
          >
            뽀모도로 시작
          </span>
        </span>
      </button>
    );
  }

  const isStudy = timer.phase === "FOCUS";
  const remainingSeconds = displayRemainingMs(timer) / 1000;
  const phaseSeconds = Math.max(isStudy ? studyMinutes : breakMinutes, 0) * 60;
  const ratio =
    phaseSeconds > 0
      ? Math.min(Math.max(remainingSeconds / phaseSeconds, 0), 1)
      : 0;
  const phaseLabel = isPaused ? "일시정지" : isStudy ? "집중" : "쉬는 시간";

  return (
    <div
      role="group"
      aria-label="뽀모도로 타이머"
      className={shellClass}
      style={shellStyle}
    >
      <Ring
        ratio={ratio}
        color={
          isStudy ? "var(--color-tomato)" : "var(--color-green-normal)"
        }
      />

      {isConfirmingStop ? (
        <div
          role="alertdialog"
          aria-label="뽀모도로를 정지할까요?"
          className="absolute flex flex-col items-center gap-2 text-white"
          style={{ fontSize: scaled(0.07, 11) }}
          onKeyDown={(event) => {
            if (event.key === "Escape") setIsConfirmingStop(false);
          }}
        >
          <span className="font-semibold">정지할까요?</span>
          <div className="flex gap-1">
            <button
              type="button"
              autoFocus
              onClick={() => setIsConfirmingStop(false)}
              className="cursor-pointer rounded-full bg-white/10 px-[0.75em] py-[0.35em] font-semibold outline-none transition hover:bg-white/25 focus-visible:ring-2 focus-visible:ring-white"
            >
              취소
            </button>
            <button
              type="button"
              disabled={isStopping}
              onClick={onStop}
              className="cursor-pointer rounded-full bg-tomato px-[0.75em] py-[0.35em] font-semibold outline-none transition hover:brightness-115 focus-visible:ring-2 focus-visible:ring-white disabled:opacity-50"
            >
              정지
            </button>
          </div>
        </div>
      ) : (
        <div className="absolute flex flex-col items-center">
          <span
            className={`whitespace-nowrap font-medium leading-none ${isStudy ? "text-white/50" : "text-green-normal"}`}
            style={{ fontSize: scaled(0.06, 10) }}
          >
            {phaseLabel} {timer.currentRound ?? 1}/{Math.max(repeat, 1)}
          </span>
          <span
            className={`font-semibold leading-tight tracking-tight tabular-nums ${isPaused ? "text-white/55" : "text-white"}`}
            style={{ fontSize: scaled(0.175) }}
          >
            {formatTime(Math.ceil(remainingSeconds))}
          </span>
          <div className="mt-[4%] flex items-center gap-1.5">
            {isPaused ? (
              <button
                type="button"
                aria-label="뽀모도로 다시 시작"
                title="다시 시작"
                disabled={isResuming}
                onClick={onResume}
                className={CONTROL_CLASS}
                style={CONTROL_STYLE}
              >
                <Play className="translate-x-[6%]" fill="currentColor" />
              </button>
            ) : timer.status === "RUNNING" ? (
              <button
                type="button"
                aria-label="뽀모도로 일시정지"
                title="일시정지"
                disabled={isPausing}
                onClick={onPause}
                className={CONTROL_CLASS}
                style={CONTROL_STYLE}
              >
                <Pause fill="currentColor" strokeWidth={0} />
              </button>
            ) : null}
            <button
              type="button"
              aria-label="뽀모도로 정지"
              title="정지"
              disabled={isStopping}
              onClick={() => setIsConfirmingStop(true)}
              className={CONTROL_CLASS}
              style={CONTROL_STYLE}
            >
              <Square className="scale-85" fill="currentColor" strokeWidth={0} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
