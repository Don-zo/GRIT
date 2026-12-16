import type { ActivityStatus } from "@/apis/domains/friend/type";
import { statusInfo } from "./friendStatusInfo";

export default function FriendStatus({
  status,
  badge = false,
}: {
  status: ActivityStatus;
  badge?: boolean;
}) {
  const { label, color } = statusInfo[status];
  return badge ? (
    <span
      aria-hidden="true"
      className={`pointer-events-none absolute -bottom-0.5 right-0 h-4 w-4 rounded-full border-[3px] border-[#2E323A] bg-current transition-colors ${color}`}
    />
  ) : (
    <span className={`inline-flex shrink-0 items-center gap-1.5 text-xs font-medium ${color}`}>
      <span className="h-2 w-2 rounded-full bg-current" />
      {label}
    </span>
  );
}
