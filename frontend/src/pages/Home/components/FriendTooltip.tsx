import FriendStatus from "./FriendStatus";
import type { ActivityStatus } from "@/apis/domains/friend/type";
import { createPortal } from "react-dom";

type FriendTooltipProps = {
  nickname: string;
  status?: ActivityStatus;
  introduction: string;
  top: number;
  left: number;
};

export default function FriendTooltip({
  nickname,
  status,
  introduction,
  top,
  left,
}: FriendTooltipProps) {
  return createPortal(
    <div
      role="tooltip"
      className="pointer-events-none fixed z-50 max-w-64 shadow-lg rounded-xl border border-white/10 bg-[#1e2228] px-3.5 py-2.5 text-left"
      style={{
        top,
        left,
        transform: "translateY(-50%)",
      }}
    >
      <div className="absolute left-0 top-1/2 h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rotate-45 border-b border-l border-white/10 bg-[#1e2228]" />
      <div className="relative flex items-center gap-3">
        <span className="truncate text-sm font-semibold text-[#D6FDE5]">{nickname}</span>
        {status && <FriendStatus status={status} />}
      </div>
      {introduction && <p className="mt-1 break-words text-xs leading-relaxed text-white/60">{introduction}</p>}
    </div>,
    document.body,
  );
}
