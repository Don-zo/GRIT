import { Pencil, UserRound } from "lucide-react";
import Avatar from "@/components/Avatar";
import type { MemberResponse } from "@/apis/domains/auth/type";
import { formatDDayLabel, formatDisplayDate } from "@/utils/date";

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
  const hasDDay = Boolean(member?.dDayDate);
  const dDayTitle =
    member?.dDayTitle?.trim() ||
    (hasDDay || isFriend ? "이름 미설정" : "다가오는 시험이나 목표일을 등록해 보세요");
  const displayName = member?.nickname?.trim() || member?.email || "—";
  const motivation =
    member?.introduction?.trim() ||
    (isFriend ? "등록된 소개가 없습니다." : "소개를 입력해주세요");

  return (
    <div
      className={`flex w-full flex-col p-5 sm:p-6 lg:w-1/2 ${isFriend ? "" : "rounded-2xl bg-gradient-to-br from-[#356a55] to-green-dark shadow-[inset_0_1px_0_rgba(255,255,255,0.12),inset_0_0_0_1px_rgba(255,255,255,0.04)]"}`}
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <UserRound
            className="h-4.5 w-4.5 text-home-accent"
            strokeWidth={1.75}
          />
          <span className="text-[15px] text-white/80">
            {isFriend ? "친구 정보" : "내 정보"}
          </span>
        </div>
        {onOpenSettings && (
          <button
            type="button"
            onClick={onOpenSettings}
            disabled={isLoading}
            aria-label="내 정보 수정"
            title="내 정보 수정"
            className="-mr-1.5 grid h-8 w-8 cursor-pointer place-items-center rounded-full text-white/50 transition-colors hover:bg-white/10 hover:text-white disabled:opacity-50"
          >
            <Pencil className="h-4 w-4" strokeWidth={1.75} />
          </button>
        )}
      </div>

      {onRetry && (
        <p className="mt-3 text-sm text-red-300">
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

      <div className="mt-5 flex flex-1 flex-col justify-between gap-5">
        <div className="flex flex-1 items-center gap-5">
          <Avatar size={88} src={member?.imageUrl} />
          <div className="flex min-w-0 flex-1 flex-col gap-2">
            <p className="break-keep [overflow-wrap:anywhere]">
              <span className="text-[22px] font-semibold leading-tight">
                {isLoading ? "…" : displayName}
              </span>
              <span className="text-bodyMd text-white/60"> 님, 화이팅 ^^</span>
            </p>
            <p className="line-clamp-2 break-keep text-bodyMd leading-relaxed text-green-light/80 [overflow-wrap:anywhere]">
              {isLoading ? "불러오는 중…" : motivation}
            </p>
          </div>
        </div>

        <div
          className="flex items-center justify-between gap-5 border-t border-white/10 pt-4"
        >
          <span className="shrink-0 text-[28px] font-semibold leading-none tracking-tight text-green-normal tabular-nums">
            {hasDDay ? formatDDayLabel(member?.dDayDate) : "D-day"}
          </span>
          <div className="min-w-0 text-right">
            <p className="line-clamp-2 break-keep text-bodyMd text-white/85 [overflow-wrap:anywhere]">
              {dDayTitle}
            </p>
            {hasDDay && (
              <p className="mt-0.5 text-bodySm text-white/45">
                {formatDisplayDate(member?.dDayDate ?? null)}까지
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
