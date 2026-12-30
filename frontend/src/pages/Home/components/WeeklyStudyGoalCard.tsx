import type { WeeklyStudyProgress } from "@/apis/domains/studyTime/type";
import { formatStudyGoalDisplay } from "@/utils/studyGoalTime";
import { getStudyTimeProgressPercent } from "@/utils/studyTime";

interface WeeklyStudyGoalCardProps {
  title?: string;
  goal?: string | null;
  studyTime?: WeeklyStudyProgress;
  isLoading?: boolean;
  isError?: boolean;
}

export default function WeeklyStudyGoalCard({
  title = "이번 주 목표 공부시간",
  goal,
  studyTime,
  isLoading,
  isError,
}: WeeklyStudyGoalCardProps) {
  const goalTimeLabel = formatStudyGoalDisplay(goal);
  const studyProgressPercent = getStudyTimeProgressPercent(
    studyTime?.currentWeekStudyTimeSeconds ?? 0,
    studyTime?.weeklyStudyTimeGoalSeconds,
  );

  return (
    <div className="w-full rounded-2xl bg-home-card p-5">
      <div className="mb-3 flex items-center justify-between gap-3">
        <span className="min-w-0 break-keep text-bodyMd leading-bodyMd [overflow-wrap:anywhere]">
          {title}
        </span>
        <span className="shrink-0 text-right text-bodyMd leading-bodyMd">
          {isLoading ? "…" : goalTimeLabel}
        </span>
      </div>
      {isError && !studyTime ? (
        <p className="text-caption font-semibold text-red-300 in-[#friend-info]:text-white">공부시간 조회 실패</p>
      ) : (
        <div className="h-4 w-full overflow-hidden rounded-full bg-home-track">
          <div
            className="h-full rounded-full bg-green-normal transition-all duration-300"
            style={{ width: `${studyProgressPercent}%` }}
          />
        </div>
      )}
    </div>
  );
}
