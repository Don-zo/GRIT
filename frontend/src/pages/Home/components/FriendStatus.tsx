import { BookOpen } from "lucide-react";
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
  const icon = status === "STUDYING" ? (
    <BookOpen aria-hidden size={badge ? 15 : 13} strokeWidth={2.5} />
  ) : (
    <span className={badge ? "size-2.5 rounded-full bg-current" : "size-2 rounded-full bg-current"} />
  );

  if (badge) {
    return (
      <span
        aria-hidden="true"
        className={`pointer-events-none absolute -bottom-1 -right-0.5 grid size-5 place-items-center rounded-full bg-[#2E323A] transition-colors ${color}`}
      >
        {icon}
      </span>
    );
  }

  return (
    <span className={`inline-flex shrink-0 items-center gap-1.5 text-xs font-medium ${color}`}>
      {icon}
      {label}
    </span>
  );
}
