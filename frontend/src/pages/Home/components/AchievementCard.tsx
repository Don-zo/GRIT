import type { TodoAchievementResponse } from "@/apis/domains/todo/type";
import dayjs from "dayjs";
import { useQuery } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { Trophy, ChevronRight } from "lucide-react";
import { QUERY_KEYS } from "@/apis/constants/queryKeys";
import { todoApi } from "@/apis/domains/todo/api";
import { userApi } from "@/apis/domains/user/api";
import { getAccessToken } from "@/utils/tokenStorage";
import { PATHS } from "@/routes/path";
import ProgressRing from "@/components/ProgressRing";

const DAY_LABELS = ["일", "월", "화", "수", "목", "금", "토"] as const;
// 오른쪽 끝 막대는 툴팁이 카드 밖으로 나가지 않도록 왼쪽에 표시
const TOOLTIP_FLIP_INDEX = 5;

type WeeklyItem = {
  day: string;
  dateLabel: string;
  progress: number;
  totalCount: number | null;
};

const EMPTY_WEEKLY_DATA: WeeklyItem[] = Array.from(
  { length: 7 },
  (_, index) => {
    const date = dayjs().subtract(7 - index, "day");
    return {
      day: DAY_LABELS[date.day()],
      dateLabel: date.format("M/D"),
      progress: 0,
      totalCount: null,
    };
  },
);

export default function MyAchievementCard() {
  const navigate = useNavigate();
  const accessToken = getAccessToken();
  const { data: member } = useQuery({
    queryKey: QUERY_KEYS.member.me,
    queryFn: userApi.get,
    enabled: accessToken != null,
  });
  const userId = member?.id ?? null;

  const { data, isLoading, isError } = useQuery({
    queryKey: QUERY_KEYS.todos.achievement(userId),
    queryFn: () => {
      if (userId == null) {
        throw new Error("로그인 사용자 정보가 필요합니다.");
      }
      return todoApi.getAchievement();
    },
    enabled: userId != null,
  });

  return (
    <AchievementCard
      data={data}
      isLoading={isLoading}
      isError={isError}
      onOpenTodos={() => navigate(PATHS.TODO)}
    />
  );
}

interface AchievementCardProps {
  embedded?: boolean;
  title?: string;
  data?: TodoAchievementResponse;
  isLoading: boolean;
  isError: boolean;
  onOpenTodos?: () => void;
}

export function AchievementCard({
  embedded = false,
  title = "오늘의 투두 달성도",
  data,
  isLoading,
  isError,
  onOpenTodos,
}: AchievementCardProps) {
  const resolvedTodayProgress = data?.today.achievementRate ?? 0;
  const todayTotal = data?.today.totalCount ?? 0;
  const todayDone = data?.today.doneCount ?? 0;
  const resolvedWeeklyData: WeeklyItem[] =
    data?.last7Days.map((item) => ({
      day: DAY_LABELS[dayjs(item.date).day()] ?? "",
      dateLabel: dayjs(item.date).format("M/D"),
      progress: item.achievementRate ?? 0,
      totalCount: item.totalCount,
    })) ?? EMPTY_WEEKLY_DATA;

  return (
    <div
      className={`flex w-full flex-col p-5 select-none sm:p-6 lg:w-1/2 ${embedded ? "" : "rounded-2xl bg-home-card surface-lit"}`}
    >
      <div className="flex items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-2">
          <Trophy
            className="h-4.5 w-4.5 shrink-0 text-home-accent"
            strokeWidth={1.75}
          />
          <span className="break-keep text-[15px] text-white/80 [overflow-wrap:anywhere]">
            {title}
          </span>
        </div>
        {onOpenTodos && (
          <button
            type="button"
            onClick={onOpenTodos}
            aria-label="투두로 이동"
            title="투두로 이동"
            className="-mr-1.5 grid h-8 w-8 shrink-0 cursor-pointer place-items-center rounded-full text-white/45 transition-colors hover:bg-white/10 hover:text-white"
          >
            <ChevronRight className="h-4.5 w-4.5" strokeWidth={1.75} />
          </button>
        )}
      </div>

      <div className="mt-6 flex flex-1 items-center gap-6 sm:gap-10">
        <ProgressRing value={resolvedTodayProgress} size={128} thickness={9}>
          <span className="text-[28px] font-semibold leading-none tracking-tight tabular-nums">
            {data ? resolvedTodayProgress : "–"}
            <span className="ml-0.5 text-bodyMd font-medium text-white/50">
              %
            </span>
          </span>
          <span className="mt-1.5 text-bodySm text-white/50">
            {todayTotal > 0 ? `${todayDone}/${todayTotal} 완료` : "할 일 없음"}
          </span>
        </ProgressRing>

        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between text-bodySm text-white/50">
            <h3>지난 7일</h3>
            {isLoading && <span>불러오는 중…</span>}
            {isError && !isLoading && (
              <span className="text-[#f0a09b]">조회 실패</span>
            )}
          </div>
          <div className="mt-4 flex items-end">
            {resolvedWeeklyData.map((item, index) => {
              const hasTodos = (item.totalCount ?? 0) > 0;
              const isFlipped = index >= TOOLTIP_FLIP_INDEX;
              return (
                <div
                  key={index}
                  tabIndex={0}
                  className="group relative flex flex-1 flex-col items-center gap-2.5 outline-none"
                >
                  <div className="relative flex h-20 w-2 flex-col justify-end overflow-hidden rounded-full bg-white/10 transition-colors group-hover:bg-white/20">
                    <div
                      className="w-full rounded-full bg-gradient-to-t from-green-semidark to-green-normal transition-all duration-600"
                      style={{ height: `${item.progress}%` }}
                    />
                  </div>
                  <span className="shrink-0 text-bodySm text-white/50">
                    {item.day}
                  </span>

                  <div
                    role="tooltip"
                    className={`pointer-events-none invisible absolute top-1/2 z-10 -translate-y-1/2 whitespace-nowrap rounded-xl border border-white/10 bg-[#1e2228] px-3 py-2 text-left opacity-0 transition-opacity duration-150 group-hover:visible group-hover:opacity-100 group-focus-visible:visible group-focus-visible:opacity-100 ${
                      isFlipped
                        ? "right-[calc(50%+18px)]"
                        : "left-[calc(50%+18px)]"
                    }`}
                  >
                    <div
                      className={`absolute top-1/2 h-2.5 w-2.5 -translate-y-1/2 rotate-45 bg-[#1e2228] ${
                        isFlipped
                          ? "right-0 translate-x-1/2 border-t border-r border-white/10"
                          : "left-0 -translate-x-1/2 border-b border-l border-white/10"
                      }`}
                    />
                    <p className="text-caption text-gray-light">
                      {item.dateLabel} ({item.day})
                    </p>
                    {hasTodos ? (
                      <p className="text-bodySm font-semibold text-[#D6FDE5]">
                        {item.progress}%
                      </p>
                    ) : (
                      <p className="text-bodySm text-white">기록 없음</p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
