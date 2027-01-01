import { useState, type RefObject } from "react";
import { formatStudyGoal } from "@/utils/studyGoalTime";

const MAX_TOTAL_MINUTES = 23 * 60 + 59;

const QUICK_ADDS = [
  { label: "+30분", minutes: 30 },
  { label: "+1시간", minutes: 60 },
  { label: "+5시간", minutes: 300 },
];

const INPUT_CLASS =
  "w-12 rounded-md bg-transparent text-center text-2xl font-semibold text-white tabular-nums outline-none placeholder:text-white/30 focus:bg-white/10 disabled:opacity-50";

const CHIP_CLASS =
  "h-9 cursor-pointer rounded-full bg-white/[0.07] px-3.5 text-sm font-medium text-white transition hover:bg-white/20 disabled:cursor-not-allowed disabled:opacity-40";

const toNumber = (value: string) =>
  Number(value.replace(/\D/g, "").slice(0, 3));

type WeeklyStudyGoalPickerProps = {
  hours: number;
  minutes: number;
  disabled?: boolean;
  hoursInputRef?: RefObject<HTMLInputElement | null>;
  onChange: (hours: number, minutes: number) => void;
};

export default function WeeklyStudyGoalPicker({
  hours,
  minutes,
  disabled = false,
  hoursInputRef,
  onChange,
}: WeeklyStudyGoalPickerProps) {
  const [isOverLimit, setIsOverLimit] = useState(false);
  const total = hours * 60 + minutes;

  const setTotal = (next: number) => {
    const clamped = Math.min(next, MAX_TOTAL_MINUTES);
    setIsOverLimit(next > MAX_TOTAL_MINUTES);
    onChange(Math.floor(clamped / 60), clamped % 60);
  };

  const dailyAverage = Math.round(total / 7);
  const dailyAverageLabel = formatStudyGoal(
    Math.floor(dailyAverage / 60),
    dailyAverage % 60,
  );

  return (
    <div>
      <div className="flex flex-wrap items-center gap-3">
        <div className="flex h-14 items-center gap-1 rounded-xl bg-white/[0.06] px-3 ring-1 ring-inset ring-white/[0.05] transition-shadow focus-within:ring-green-normal/60">
          <input
            ref={hoursInputRef}
            type="text"
            inputMode="numeric"
            aria-label="목표 시간"
            placeholder="0"
            value={hours || ""}
            disabled={disabled}
            onFocus={(event) => event.target.select()}
            onChange={(event) =>
              setTotal(toNumber(event.target.value) * 60 + minutes)
            }
            className={INPUT_CLASS}
          />
          <span className="text-bodyLg text-gray-normal">시간</span>
          <input
            type="text"
            inputMode="numeric"
            aria-label="목표 분"
            placeholder="0"
            value={minutes || ""}
            disabled={disabled}
            onFocus={(event) => event.target.select()}
            onChange={(event) =>
              setTotal(hours * 60 + Math.min(59, toNumber(event.target.value)))
            }
            className={`${INPUT_CLASS} ml-2`}
          />
          <span className="text-bodyLg text-gray-normal">분</span>
        </div>

        <div className="flex flex-wrap gap-2">
          {QUICK_ADDS.map(({ label, minutes: added }) => (
            <button
              key={label}
              type="button"
              disabled={disabled || total >= MAX_TOTAL_MINUTES}
              onClick={() => setTotal(total + added)}
              className={CHIP_CLASS}
            >
              {label}
            </button>
          ))}
          <button
            type="button"
            disabled={disabled || total === 0}
            onClick={() => setTotal(0)}
            className="h-9 cursor-pointer rounded-lg px-2 text-sm text-gray-normal underline-offset-4 transition hover:text-white hover:underline disabled:cursor-not-allowed disabled:opacity-40"
          >
            초기화
          </button>
        </div>
      </div>

      <p
        aria-live="polite"
        className={`mt-3 text-[13px] ${isOverLimit ? "text-[#f0a09b]" : "text-white/45"}`}
      >
        {isOverLimit
          ? "최대 23시간 59분까지 정할 수 있어요."
          : total > 0
            ? `하루 평균 ${dailyAverageLabel || "1분 미만"}이에요.`
            : "일주일 동안 공부할 시간을 입력해 주세요."}
      </p>
    </div>
  );
}
