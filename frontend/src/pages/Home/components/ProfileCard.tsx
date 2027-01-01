import { useState } from "react";
import { Settings, MessageCircle, UserRound } from "lucide-react";
import Avatar from "@/components/Avatar";
import SettingsModal from "@/pages/Home/components/Modals/ProfileSettingsModal";
import WeeklyStudyGoalCard from "@/pages/Home/components/WeeklyStudyGoalCard";
import { useMember } from "@/hooks/useMember";
import { useStudyTime } from "@/hooks/useStudyTime";
import type { MemberResponse } from "@/apis/domains/auth/type";
import { formatDisplayDate, getDDayDisplayParts } from "@/utils/date";

interface MyProfileCardProps {
  initialSettingsOpen: boolean;
  oauthFirstTimeUser: boolean;
}

export default function MyProfileCard({
  initialSettingsOpen = false,
  oauthFirstTimeUser = false,
}: MyProfileCardProps) {
  const [settingsMode, setSettingsMode] = useState<"initial" | "edit" | null>(
    initialSettingsOpen && oauthFirstTimeUser ? "initial" : null,
  );

  const { data: member, isLoading, isError, refetch } = useMember();
  const studyTime = useStudyTime();

  return (
    <div className="flex w-full flex-col gap-3 self-stretch lg:w-1/2">
      <ProfileCard
        member={member}
        isLoading={isLoading}
        onRetry={isError ? refetch : undefined}
        onOpenSettings={() => setSettingsMode("edit")}
      />
      <WeeklyStudyGoalCard
        goal={member?.weeklyStudyTimeGoal}
        isLoading={isLoading}
        studyTime={studyTime.data}
        isError={studyTime.isError}
      />
      <SettingsModal
        open={settingsMode !== null}
        onClose={() => setSettingsMode(null)}
        isInitialProfile={settingsMode === "initial"}
      />
    </div>
  );
}

interface ProfileCardProps {
  member?: Omit<MemberResponse, "email"> & { email?: string };
  isLoading?: boolean;
  onRetry?: () => void;
  onOpenSettings?: () => void;
}

export function ProfileCard({
  member,
  isLoading,
  onRetry,
  onOpenSettings,
}: ProfileCardProps) {
  const isFriend = !onOpenSettings;
  const { sign: dDaySign, days: dDayDays } = getDDayDisplayParts(
    member?.dDayDate,
  );
  const targetDateLabel = member?.dDayDate
    ? `${formatDisplayDate(member.dDayDate)}까지`
    : "날짜 미설정";
  const examName = member?.dDayTitle?.trim() || "미설정";
  const displayName = member?.nickname?.trim() || member?.email || "—";
  const motivation =
    member?.introduction?.trim() ||
    (isFriend ? "등록된 소개가 없습니다." : "소개를 입력해주세요");

  return (
    <div
      className={`flex flex-col px-5 pt-5 sm:px-6 sm:pt-6 ${isFriend ? "shrink-0" : "min-h-0 flex-1 rounded-2xl bg-green-dark pb-5 sm:pb-6"}`}
    >
      <div className="mb-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <UserRound className="h-5 w-5 text-home-accent" strokeWidth={2} />
          <span className="text-bodyLg leading-bodyLg">
            {isFriend ? "친구 정보" : "내 정보"}
          </span>
        </div>
        {onOpenSettings && (
          <button
            type="button"
            onClick={onOpenSettings}
            disabled={isLoading}
            aria-label="설정"
            className="rounded-md p-1 text-white transition-colors hover:bg-green-darkest/40 disabled:opacity-50"
          >
            <Settings className="h-4 w-4 cursor-pointer" strokeWidth={2} />
          </button>
        )}
      </div>

      {onRetry && (
        <p className="mb-3 text-sm text-red-300">
          프로필을 불러오지 못했습니다.{" "}
          <button
            type="button"
            onClick={onRetry}
            className="cursor-pointer underline"
          >
            다시 시도
          </button>
        </p>
      )}

      <div className="flex min-h-0 flex-1 flex-col items-stretch gap-3 sm:flex-row">
        <div className="flex min-w-0 flex-1 items-center gap-3">
          <Avatar size={88} src={member?.imageUrl} />
          <div className="flex min-w-0 flex-1 flex-col gap-2">
            <p className="break-keep [overflow-wrap:anywhere]">
              <span className="text-h4 font-bold leading-h4">
                {isLoading ? "…" : displayName}
              </span>
              <span className="text-bodyMd leading-bodyMd"> 님, 화이팅 ^^</span>
            </p>
            <div
              className={`flex items-start gap-2 ${isFriend ? "text-inherit" : "text-green-light"}`}
            >
              <MessageCircle className="mt-px h-4 w-4 shrink-0" />
              <p className="line-clamp-2 break-keep text-bodySm leading-bodySm [overflow-wrap:anywhere]">
                {isLoading ? "불러오는 중…" : motivation}
              </p>
            </div>
          </div>
        </div>

        <div
          className={`flex w-full shrink-0 flex-col sm:w-[158px] justify-center rounded-xl p-3.5 ${isFriend ? "bg-gray-darkest/50" : "bg-green-darkest/45"}`}
        >
          <p className={`break-keep text-[11px] leading-4 tracking-wide ${isFriend ? "text-gray-normal" : "text-white/50"}`}>
            {targetDateLabel}
          </p>

          <div className="mt-1.5 flex items-baseline gap-0.5 text-green-normal">
            <span className="text-[22px] font-bold leading-none">
              D{dDaySign}
            </span>
            <span className="text-[32px] font-bold leading-none tracking-tight">
              {dDayDays}
            </span>
          </div>

          <div className="mt-2.5 border-t border-white/10 pt-2">
            <p className="line-clamp-2 break-keep text-bodySm font-medium leading-bodySm text-white/85">
              {examName}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
