import { useOutletContext } from "react-router-dom";
import type { ActivityStatus, FriendDetail } from "@/apis/domains/friend/type";
import FriendStatus from "./FriendStatus";
import { statusInfo } from "./friendStatusInfo";
import { useState } from "react";
import { Plus, User, UserCog } from "lucide-react";
import { useMember } from "@/hooks/useMember";
import AddFriendModal from "@/pages/Home/components/Modals/AddFriendModal";
import FriendTooltip from "./FriendTooltip";

type LeftSidebarProps = {
  onOpenFriendManage?: () => void;
  onAddFriend?: () => void;
  friends: FriendDetail[];
  isFriendsError: boolean;
  onSelectFriend: (friendId: number) => void;
  selectedFriendId?: number;
};

interface HoveredProfile {
  nickname: string;
  introduction: string;
  isFriend?: boolean;
}

export default function LeftSidebar({
  friends,
  isFriendsError,
  onAddFriend,
  onSelectFriend,
  selectedFriendId,
  onOpenFriendManage,
}: LeftSidebarProps) {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [hovered, setHovered] = useState<HoveredProfile | null>(null);

  const { data: member, isLoading: isMemberLoading } = useMember();

  const myStatus = useOutletContext<ActivityStatus | null | undefined>();
  const myNickname = member?.nickname?.trim() || member?.email || "나";
  const myIntroduction = member?.introduction?.trim() ?? "";

  const handleFriendManageModalOpen = () => {
    onOpenFriendManage?.();
  };

  const handleAddFriend = () => {
    setIsModalOpen(true);
    onAddFriend?.();
  };

  const [tooltipPosition, setTooltipPosition] = useState<{
    top: number;
    left: number;
  } | null>(null);

  const handleMouseEnter = (
    e: React.SyntheticEvent<HTMLButtonElement>,
    profile: HoveredProfile,
  ) => {
    const rect = e.currentTarget.getBoundingClientRect();
    setHovered(profile);
    setTooltipPosition({
      top: rect.top + rect.height / 2,
      left: rect.right + 12,
    });
  };

  const handleMouseLeave = () => {
    setHovered(null);
    setTooltipPosition(null);
  };

  return (
    <aside className="flex w-17 flex-col items-center bg-[#2E323A] py-5">
      <AddFriendModal
        open={isModalOpen}
        onClose={() => setIsModalOpen(false)}
      />

      {isFriendsError && (
        <p className="mb-2 px-2 text-center text-[10px] text-red-300">
          친구 목록을 불러오지 못했습니다
        </p>
      )}

      <nav className="flex w-full flex-1 flex-col items-center gap-2 overflow-visible px-2">
        {!isMemberLoading && member && (
          <>
            <div className="relative flex w-full flex-col items-center">
              <button
                type="button"
                onMouseEnter={(e) =>
                  handleMouseEnter(e, {
                    nickname: myNickname,
                    introduction: myIntroduction,
                  })
                }
                onMouseLeave={handleMouseLeave}
                className="flex w-full flex-col items-center"
                onFocus={(e) =>
                  handleMouseEnter(e, {
                    nickname: myNickname,
                    introduction: myIntroduction,
                  })
                }
                onBlur={handleMouseLeave}
                aria-label={
                  myStatus
                    ? `내 프로필, ${statusInfo[myStatus].label}`
                    : "내 프로필"
                }
              >
                <div
                  className={[
                    "grid h-12 w-12 place-items-center overflow-hidden rounded-2xl",
                    "bg-[#3E7358] shadow-[0_10px_30px_rgba(0,0,0,0.30)]",
                    "ring-2 ring-transparent",
                  ].join(" ")}
                >
                  {member.imageUrl ? (
                    <img
                      src={member.imageUrl}
                      alt=""
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <User size={22} className="text-white" />
                  )}
                </div>
                {myStatus && <FriendStatus status={myStatus} badge />}
              </button>
            </div>
            <div
              className="my-1 w-8 border-t border-white/20"
              aria-hidden="true"
            />
          </>
        )}

        <button
          type="button"
          onClick={handleFriendManageModalOpen}
          aria-label="친구 관리"
          className="grid h-12 w-12 place-items-center rounded-2xl bg-[#3E7358] border-none text-white hover:brightness-110 transition"
        >
          <UserCog size={21} className="translate-x-px" />
        </button>

        {friends.map((f) => {
          const selected = f.id === selectedFriendId;

          return (
            <div
              key={f.id}
              className="relative flex w-full flex-col items-center"
            >
              <button
                type="button"
                onClick={() => {
                  handleMouseLeave();
                  onSelectFriend(f.id);
                }}
                aria-expanded={selected}
                aria-controls={selected ? "friend-info" : undefined}
                onMouseEnter={(e) =>
                  handleMouseEnter(e, { ...f, isFriend: true })
                }
                onFocus={(e) => handleMouseEnter(e, { ...f, isFriend: true })}
                onBlur={handleMouseLeave}
                onMouseLeave={handleMouseLeave}
                className="relative flex w-full cursor-pointer flex-col items-center"
                aria-label={`${f.nickname} 프로필${f.activityStatus ? ", " + statusInfo[f.activityStatus].label : ""}`}
              >
                <div
                  className={[
                    "grid h-12 w-12 place-items-center overflow-hidden rounded-2xl",
                    "bg-[#3E7358] shadow-[0_10px_30px_rgba(0,0,0,0.30)]",
                    "ring-2 transition-shadow",
                    selected
                      ? "ring-green-normal"
                      : "ring-transparent hover:ring-white/40",
                  ].join(" ")}
                >
                  {f.imageUrl ? (
                    <img
                      src={f.imageUrl}
                      alt=""
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <User size={22} className="text-white" />
                  )}
                </div>
                {f.activityStatus && (
                  <FriendStatus status={f.activityStatus} badge />
                )}
              </button>
            </div>
          );
        })}

        {hovered && tooltipPosition && (
          <FriendTooltip
            nickname={hovered.nickname}
            introduction={hovered.introduction}
            status={
              hovered.isFriend
                ? friends.find((f) => f.nickname === hovered.nickname)
                    ?.activityStatus
                : (myStatus ?? undefined)
            }
            top={tooltipPosition.top}
            left={tooltipPosition.left}
          />
        )}
        <button
          type="button"
          onClick={handleAddFriend}
          aria-label="친구 추가"
          className="mb-2 grid h-12 w-12 place-items-center rounded-2xl bg-white/10 text-white hover:bg-[#3E7358] transition"
        >
          <Plus size={24} />
        </button>
      </nav>
    </aside>
  );
}
