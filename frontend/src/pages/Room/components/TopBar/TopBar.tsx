import { useRef, useState } from "react";
import { ListChecks, Pause, Play, Settings } from "lucide-react";
import { Link } from "react-router-dom";
import { PATHS } from "@/routes/path";
import { useMember } from "@/hooks/useMember";
import { useOutsideClick } from "@/hooks/useOutsideClick";
import { formatDDayLabel } from "@/utils/date";
import { formatStudyGoal, parseStudyGoal } from "@/utils/studyGoalTime";
import {
  formatStudySecondsAsClock,
  getStudyTimeProgressPercent,
} from "@/utils/studyTime";
import ProgressRing from "@/components/ProgressRing";
import RoomSettingsModal from "./RoomSettingsModal";

type TopBarProps = {
  isTodoOpen: boolean;
  onToggleTodo: () => void;
  displayedStudySeconds: number;
  isStudyTimerRunning: boolean;
  isStudyTimerPending: boolean;
  onToggleStudyTimer: () => void;
  weeklyStudyTimeGoalSeconds?: number | null;
  isBackgroundBlurEnabled: boolean;
  onToggleBackgroundBlur: (enabled: boolean) => void;
};

const menuButtonClass = (isActive: boolean) =>
  `grid h-11 w-11 cursor-pointer place-items-center rounded-full text-green-normal outline-none transition-colors focus-visible:ring-2 focus-visible:ring-green-normal ${
    isActive ? "bg-white/12" : "hover:bg-white/8"
  }`;

export default function TopBar({
  isTodoOpen,
  onToggleTodo,
  displayedStudySeconds,
  isStudyTimerRunning,
  isStudyTimerPending,
  onToggleStudyTimer,
  weeklyStudyTimeGoalSeconds,
  isBackgroundBlurEnabled,
  onToggleBackgroundBlur,
}: TopBarProps) {
  const { data: member } = useMember();

  const [settingsOpen, setSettingsOpen] = useState(false);
  const settingsWrapperRef = useRef<HTMLDivElement>(null);

  useOutsideClick(
    settingsWrapperRef,
    () => setSettingsOpen(false),
    settingsOpen,
  );

  const memberGoal = parseStudyGoal(member?.weeklyStudyTimeGoal);
  const goalSeconds =
    weeklyStudyTimeGoalSeconds ??
    memberGoal.hours * 3600 + memberGoal.minutes * 60;
  const goalLabel = formatStudyGoal(
    goalSeconds / 3600,
    Math.floor((goalSeconds % 3600) / 60),
  );
  const goalPercent = Math.floor(
    getStudyTimeProgressPercent(displayedStudySeconds, goalSeconds),
  );

  return (
    <div className="flex h-22 w-full shrink-0 items-center justify-between gap-4 px-6">
      <div className="flex h-full min-w-0 items-center gap-4 lg:gap-6">
        <Link
          to={PATHS.HOME}
          className="flex h-full cursor-pointer items-center text-[40px] font-extrabold text-green-normal lg:text-[50px]"
          aria-label="캠스터디를 미니플레이어로 전환하고 홈으로 이동"
          title="미니플레이어로 전환하고 홈으로 이동"
        >
          GRIT
        </Link>

        <div className="flex items-center gap-3.5 text-white">
          <ProgressRing value={goalPercent} size={60} thickness={3.5}>
            <button
              type="button"
              onClick={onToggleStudyTimer}
              aria-busy={isStudyTimerPending}
              aria-label={isStudyTimerRunning ? "공부 일시정지" : "공부 시작"}
              title={isStudyTimerRunning ? "공부 일시정지" : "공부 시작"}
              className={`grid h-11 w-11 cursor-pointer place-items-center rounded-full outline-none transition hover:brightness-115 focus-visible:ring-2 focus-visible:ring-white/70 active:scale-95 ${
                isStudyTimerRunning
                  ? "bg-green-semidark text-white"
                  : "bg-green-normal text-green-darkest"
              }`}
            >
              {isStudyTimerRunning ? (
                <Pause size={19} fill="currentColor" strokeWidth={0} />
              ) : (
                <Play size={19} fill="currentColor" className="translate-x-px" />
              )}
            </button>
          </ProgressRing>

          <div className="whitespace-nowrap">
            <div className="flex items-center gap-1.5 text-bodySm leading-none text-white/50">
              {isStudyTimerRunning ? (
                <span className="flex items-center gap-1.5 text-green-normal">
                  <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-green-normal motion-reduce:animate-none" />
                  공부 시간 측정 중
                </span>
              ) : (
                "이번 주 공부 시간"
              )}
            </div>
            <div className="mt-1.5 flex items-baseline gap-2">
              <span className="text-[30px] font-semibold leading-none tracking-tight tabular-nums">
                {formatStudySecondsAsClock(displayedStudySeconds)}
              </span>
              <span className="text-bodyMd text-white/40">
                / {goalLabel || "목표 미설정"}
              </span>
            </div>
          </div>
        </div>

        {member?.dDayDate && (
          <div className="flex min-w-0 items-center gap-4 lg:gap-6">
            <span aria-hidden className="h-8 w-px shrink-0 bg-white/10" />
            <div className="min-w-0 leading-tight">
              <div className="whitespace-nowrap text-h4 font-semibold text-green-normal tabular-nums">
                {formatDDayLabel(member.dDayDate)}
              </div>
              {member.dDayTitle && (
                <div className="mt-0.5 hidden max-w-40 truncate text-bodySm text-white/50 lg:block">
                  {member.dDayTitle}
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      <div className="flex shrink-0 items-center gap-1">
        <button
          type="button"
          onClick={onToggleTodo}
          aria-pressed={isTodoOpen}
          aria-label="할 일 목록"
          title={isTodoOpen ? "할 일 목록 닫기" : "할 일 목록 열기"}
          className={menuButtonClass(isTodoOpen)}
        >
          <ListChecks size={25} strokeWidth={1.6} />
        </button>

        <div
          className="relative"
          ref={settingsWrapperRef}
          onKeyDown={(event) => {
            if (event.key === "Escape") setSettingsOpen(false);
          }}
        >
          <button
            type="button"
            onClick={() => setSettingsOpen((prev) => !prev)}
            aria-expanded={settingsOpen}
            aria-label="설정"
            title="설정"
            className={menuButtonClass(settingsOpen)}
          >
            <Settings size={25} strokeWidth={1.6} />
          </button>

          <RoomSettingsModal
            open={settingsOpen}
            isBackgroundBlurEnabled={isBackgroundBlurEnabled}
            onToggleBackgroundBlur={onToggleBackgroundBlur}
          />
        </div>
      </div>
    </div>
  );
}
