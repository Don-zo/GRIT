import { Clock, Pencil } from "lucide-react";
import type { WeeklyStudyProgress } from "@/apis/domains/studyTime/type";
import { formatStudyGoal, formatStudyGoalDisplay } from "@/utils/studyGoalTime";
import { getStudyTimeProgressPercent } from "@/utils/studyTime";

interface WeeklyStudyGoalCardProps {
  embedded?: boolean;
  title?: string;
  goal?: string | null;
  studyTime?: WeeklyStudyProgress;
  isLoading?: boolean;
  isError?: boolean;
  onEdit?: () => void;
}

export default function WeeklyStudyGoalCard({
  embedded = false,
  title = "이번 주 목표 공부 시간",
  goal,
  studyTime,
  isLoading,
  isError,
  onEdit,
}: WeeklyStudyGoalCardProps) {
  const studiedSeconds = studyTime?.currentWeekStudyTimeSeconds ?? 0;
  const studiedLabel =
    formatStudyGoal(
      studiedSeconds / 3600,
      Math.floor((studiedSeconds % 3600) / 60),
    ) || "0분";
  const percent = Math.floor(
    getStudyTimeProgressPercent(
      studiedSeconds,
      studyTime?.weeklyStudyTimeGoalSeconds,
    ),
  );
  const needsGoal = !isLoading && !goal;

  return (
    <div
      className={`relative w-full overflow-hidden px-5 py-4 text-white sm:px-6 sm:py-5 ${embedded ? "" : "rounded-2xl bg-home-card surface-lit"}`}
    >
      {!embedded && (
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(90%_160%_at_100%_0%,rgba(62,115,88,0.38),transparent_70%)]"
        />
      )}
      <div className="relative">
        <div className="flex flex-col gap-x-6 gap-y-1 md:flex-row md:items-center md:justify-between">
          <div className="flex min-w-0 items-center gap-2">
            <Clock
              className="h-4.5 w-4.5 shrink-0 text-home-accent"
              strokeWidth={1.75}
            />
            <span className="min-w-0 break-keep text-[15px] text-white/80 [overflow-wrap:anywhere]">
              {title}
            </span>
            {onEdit && (
              <button
                type="button"
                onClick={onEdit}
                disabled={isLoading}
                aria-label="목표 공부 시간 수정"
                title="목표 공부 시간 수정"
                className="grid h-7 w-7 shrink-0 cursor-pointer place-items-center rounded-full text-white/40 transition-colors hover:bg-white/10 hover:text-white disabled:opacity-50"
              >
                <Pencil className="h-3.5 w-3.5" strokeWidth={1.75} />
              </button>
            )}
          </div>

          <div className="flex shrink-0 items-baseline justify-between gap-5">
            <p className="flex flex-wrap items-baseline gap-x-2 tabular-nums">
              <span className="whitespace-pre text-[28px] font-semibold leading-tight tracking-tight">
                {isLoading
                  ? "…"
                  : studiedLabel.split(/(\d+)/).map((part, index) =>
                      /\d/.test(part) ? (
                        part
                      ) : (
                        <span
                          key={index}
                          className="ml-0.5 text-[0.62em] font-medium tracking-normal text-white/70"
                        >
                          {part}
                        </span>
                      ),
                    )}
              </span>
              {!isLoading && !needsGoal && (
                <span className="text-bodyMd text-white/45">
                  / {formatStudyGoalDisplay(goal)}
                </span>
              )}
            </p>
            {isError && !studyTime ? (
              <span className="shrink-0 text-bodySm text-[#f0a09b]">
                불러오지 못했어요
              </span>
            ) : needsGoal && onEdit ? (
              <button
                type="button"
                onClick={onEdit}
                className="shrink-0 cursor-pointer rounded-full bg-green-semidark px-4 py-1.5 text-bodyMd font-medium text-white transition hover:brightness-115"
              >
                목표 정하기
              </button>
            ) : (
              <span className="shrink-0 text-bodyLg font-medium text-green-normal tabular-nums">
                {needsGoal ? "목표 미설정" : `${percent}%`}
              </span>
            )}
          </div>
        </div>

        <div
          role="progressbar"
          aria-label={title}
          aria-valuenow={percent}
          aria-valuemin={0}
          aria-valuemax={100}
          className="mt-3 h-1.5 overflow-hidden rounded-full bg-white/10"
        >
          <div
            className="h-full rounded-full bg-gradient-to-r from-green-semidark to-green-normal transition-[width] duration-700 ease-out"
            style={{ width: `${percent}%` }}
          />
        </div>
      </div>
    </div>
  );
}
