import {
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent as ReactPointerEvent,
} from "react";
import { Minus, Play, Plus, X } from "lucide-react";
import {
  clampFocusMinutes,
  clampTotalRounds,
  type PomodoroStatus,
  type StartPomodoroRequest,
} from "@/apis/domains/pomodoro/type";

type PomodoroModalProps = {
  onClose: () => void;
  onStart: (body: StartPomodoroRequest) => void;
  status?: PomodoroStatus;
  isStarting?: boolean;
  initialStudyMinutes?: number;
  initialRepeat?: number;
};

const ONE_HOUR_MINUTES = 60;
const MIN_FOCUS_MINUTES = 5;
const MAX_ROUNDS = 6;
const DIAL_SIZE = 168;
const DIAL_STROKE = 9;

const clampDialFocusMinutes = (value: number) =>
  Math.max(
    MIN_FOCUS_MINUTES,
    clampFocusMinutes(Math.round(value / 5) * 5),
  );

function PomodoroDial({
  studyMinutes,
  onChange,
}: {
  studyMinutes: number;
  onChange: (minutes: number) => void;
}) {
  const containerRef = useRef<HTMLDivElement>(null);

  const center = DIAL_SIZE / 2;
  const radius = (DIAL_SIZE - DIAL_STROKE) / 2 - 6;
  const circumference = 2 * Math.PI * radius;
  const ratio = studyMinutes / ONE_HOUR_MINUTES;
  const knobAngle = ratio * 2 * Math.PI - Math.PI / 2;

  const getMinutesFromPointer = (clientX: number, clientY: number) => {
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return null;
    const dx = clientX - (rect.left + rect.width / 2);
    const dy = clientY - (rect.top + rect.height / 2);
    if (dx === 0 && dy === 0) return null;
    const degree = (Math.atan2(dy, dx) * 180) / Math.PI;
    return (((degree + 450) % 360) / 360) * ONE_HOUR_MINUTES;
  };

  const handlePointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (event.button !== 0) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    const minutes = getMinutesFromPointer(event.clientX, event.clientY);
    if (minutes !== null) onChange(clampDialFocusMinutes(minutes));
  };

  const handlePointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (!event.currentTarget.hasPointerCapture(event.pointerId)) return;
    const minutes = getMinutesFromPointer(event.clientX, event.clientY);
    if (minutes === null) return;
    if (Math.abs(minutes - studyMinutes) > ONE_HOUR_MINUTES / 2) return;
    onChange(clampDialFocusMinutes(minutes));
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const step = { ArrowUp: 5, ArrowRight: 5, ArrowDown: -5, ArrowLeft: -5 }[
      event.key
    ];
    if (!step) return;
    event.preventDefault();
    onChange(clampDialFocusMinutes(studyMinutes + step));
  };

  return (
    <div
      ref={containerRef}
      role="slider"
      tabIndex={0}
      aria-label="집중 시간"
      aria-valuemin={MIN_FOCUS_MINUTES}
      aria-valuemax={ONE_HOUR_MINUTES}
      aria-valuenow={studyMinutes}
      aria-valuetext={`집중 ${studyMinutes}분, 휴식 ${ONE_HOUR_MINUTES - studyMinutes}분`}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onKeyDown={handleKeyDown}
      className="group/dial relative flex shrink-0 cursor-pointer touch-none select-none items-center justify-center rounded-full outline-none"
      style={{ width: DIAL_SIZE, height: DIAL_SIZE }}
    >
      <svg
        aria-hidden
        width={DIAL_SIZE}
        height={DIAL_SIZE}
        fill="none"
        strokeWidth={DIAL_STROKE}
      >
        <circle
          cx={center}
          cy={center}
          r={radius}
          stroke="var(--color-green-normal)"
          strokeDasharray={`${circumference * (1 - ratio)} ${circumference}`}
          transform={`rotate(${ratio * 360 - 90} ${center} ${center})`}
        />
        <circle
          cx={center}
          cy={center}
          r={radius}
          stroke="var(--color-tomato)"
          strokeDasharray={`${circumference * ratio} ${circumference}`}
          transform={`rotate(-90 ${center} ${center})`}
        />
      </svg>

      <span
        aria-hidden
        className="absolute h-5 w-5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white shadow-md transition-shadow group-hover/dial:ring-4 group-hover/dial:ring-white/25 group-focus-visible/dial:ring-4 group-focus-visible/dial:ring-white/50"
        style={{
          left: center + radius * Math.cos(knobAngle),
          top: center + radius * Math.sin(knobAngle),
        }}
      />

      <div className="pointer-events-none absolute flex flex-col items-center">
        <span className="text-bodySm text-white/55">집중</span>
        <span className="text-[30px] font-semibold leading-tight tabular-nums text-white">
          {studyMinutes}분
        </span>
        <span className="text-bodySm text-green-normal">
          휴식 {ONE_HOUR_MINUTES - studyMinutes}분
        </span>
      </div>
    </div>
  );
}

export default function PomodoroModal({
  onClose,
  onStart,
  status,
  isStarting = false,
  initialStudyMinutes = 45,
  initialRepeat = 1,
}: PomodoroModalProps) {
  const [studyMinutes, setStudyMinutes] = useState(
    clampDialFocusMinutes(initialStudyMinutes),
  );
  const [repeat, setRepeat] = useState(clampTotalRounds(initialRepeat));

  const isBreak = status === "BREAK";
  const isInProgress = status === "RUNNING" || status === "PAUSED";
  const stepButtonClass =
    "grid h-9 w-9 cursor-pointer place-items-center rounded-full bg-white/[0.07] text-white/80 outline-none transition hover:bg-white/15 hover:text-white focus-visible:ring-2 focus-visible:ring-white/60 disabled:cursor-not-allowed disabled:opacity-35";

  return (
    <div
      role="dialog"
      aria-label="뽀모도로 설정"
      className="absolute left-1/2 z-50 -translate-x-1/2"
      style={{ bottom: "calc(100% + 20px)" }}
    >
      <div className="relative flex w-[400px] max-w-[calc(100vw-3rem)] flex-col gap-5 rounded-2xl bg-gray-dark ring-1 ring-inset ring-white/[0.06] px-6 pb-6 pt-5 text-white shadow-xl">
        <div
          aria-hidden
          className="absolute -bottom-2 left-1/2 h-8 w-8 -translate-x-1/2 rotate-45 rounded-md bg-inherit"
        />

        <div>
          <div className="flex items-center justify-between">
            <span className="text-bodyLg font-semibold">뽀모도로</span>
            <button
              type="button"
              onClick={onClose}
              aria-label="닫기"
              className="-mr-1.5 grid h-8 w-8 cursor-pointer place-items-center rounded-full text-white/50 transition hover:bg-white/10 hover:text-white"
            >
              <X size={18} strokeWidth={1.75} />
            </button>
          </div>
          <p className="mt-1 break-keep text-bodyMd text-white/55">
            집중과 휴식을 번갈아 반복해요. 방 사람들과 타이머를 함께 봐요.
          </p>
        </div>

        <div className="flex items-center justify-between gap-6">
          <PomodoroDial
            studyMinutes={studyMinutes}
            onChange={setStudyMinutes}
          />

          <div className="flex flex-1 flex-col items-center gap-2">
            <span className="text-bodySm text-white/55">반복 횟수</span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                aria-label="반복 횟수 줄이기"
                disabled={repeat <= 1}
                onClick={() => setRepeat((prev) => clampTotalRounds(prev - 1))}
                className={stepButtonClass}
              >
                <Minus size={18} strokeWidth={1.75} />
              </button>
              <span
                aria-live="polite"
                className="w-12 text-center text-[24px] font-semibold tabular-nums"
              >
                {repeat}번
              </span>
              <button
                type="button"
                aria-label="반복 횟수 늘리기"
                disabled={repeat >= MAX_ROUNDS}
                onClick={() => setRepeat((prev) => clampTotalRounds(prev + 1))}
                className={stepButtonClass}
              >
                <Plus size={18} strokeWidth={1.75} />
              </button>
            </div>
            <span className="text-bodySm text-white/55">
              총 {repeat}시간
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={() =>
            onStart({
              focusMinutes: clampFocusMinutes(studyMinutes),
              totalRounds: clampTotalRounds(repeat),
            })
          }
          disabled={isBreak || isStarting}
          className="relative flex h-12 cursor-pointer items-center justify-center gap-2 rounded-xl bg-green-semidark font-semibold transition hover:brightness-115 disabled:cursor-not-allowed disabled:bg-white/10 disabled:text-white/50"
        >
          {isBreak ? (
            "쉬는 시간에는 다시 시작할 수 없어요"
          ) : (
            <>
              <Play size={16} fill="currentColor" />
              {isInProgress ? "이 설정으로 처음부터 다시 시작" : "시작하기"}
            </>
          )}
        </button>
      </div>
    </div>
  );
}
