import type { FriendDetail } from "@/apis/domains/friend/type";
import FriendStatus from "../FriendStatus";
import { statusInfo } from "../friendStatusInfo";
import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useToastContext } from "@/contexts/ToastContext";
import Avatar from "@/components/Avatar";
import Modal from "@/components/Modal";
import { friendApi } from "@/apis/domains/friend/api";
import { QUERY_KEYS } from "@/apis/constants/queryKeys";
import ModalListState from "./ModalListState";

type FriendManageModalProps = {
  open: boolean;
  onClose: () => void;
};

export default function FriendManageModal({
  open,
  onClose,
}: FriendManageModalProps) {
  const { notify } = useToastContext();
  const queryClient = useQueryClient();

  const [removingNickname, setRemovingNickname] = useState<string | null>(null);

  const {
    data: friends = [],
    isLoading,
    isLoadingError,
    isRefetchError,
    refetch,
  } = useQuery({
    queryKey: QUERY_KEYS.friend.all,
    queryFn: friendApi.getList,
    enabled: open,
  });

  const { mutateAsync: removeFriend } = useMutation({
    mutationFn: (nickname: string) => friendApi.removeFriend(nickname),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: QUERY_KEYS.friend.all });
      notify("친구를 해제했어요.");
    },
    onError: (error) => {
      console.log("친구 해제 실패", error);
      notify("친구를 해제하지 못했어요. 다시 시도해 주세요.", "error");
    },
  });

  const handleRemove = async (nickname: string) => {
    setRemovingNickname(nickname);
    try {
      await removeFriend(nickname);
    } catch {
      // onError에서 로깅
    } finally {
      setRemovingNickname(null);
    }
  };

  return (
    <Modal isOpen={open} onClose={onClose}>
      <Modal.Overlay />
      <Modal.Content className="w-[420px]">
        <Modal.CloseButton />
        <Modal.Header>
          <Modal.Title
            description={
              friends.length > 0
                ? `${friends.length}명과 함께 공부하고 있어요.`
                : undefined
            }
          >
            친구 관리
          </Modal.Title>
        </Modal.Header>

        <Modal.Body className="max-h-[460px] !px-3 pb-5 pt-4 sm:!px-4">
          {isLoading && <ModalListState message="불러오는 중이에요…" />}
          {isLoadingError && (
            <ModalListState
              message="친구 목록을 불러오지 못했어요."
              onRetry={refetch}
            />
          )}
          {!isLoading && !isLoadingError && friends.length === 0 && (
            <ModalListState message="아직 친구가 없어요. 왼쪽 + 버튼으로 추가해 보세요." />
          )}
          {open && friends.length > 0 && (
            <FriendList
              friends={friends}
              removingNickname={removingNickname}
              handleRemove={handleRemove}
            />
          )}
          {isRefetchError && (
            <p
              role="status"
              className="mt-2 text-center text-bodySm text-amber-200/80"
            >
              새로 불러오지 못해서 이전 목록을 보여주고 있어요.
            </p>
          )}
        </Modal.Body>
      </Modal.Content>
    </Modal>
  );
}

const smallButtonClass =
  "h-8 shrink-0 cursor-pointer rounded-full px-3.5 text-[13px] font-medium outline-none transition focus-visible:ring-2 focus-visible:ring-green-normal disabled:cursor-not-allowed disabled:opacity-50";

function FriendList({
  friends,
  removingNickname,
  handleRemove,
}: {
  friends: FriendDetail[];
  removingNickname: string | null;
  handleRemove: (nickname: string) => void;
}) {
  const [confirmingId, setConfirmingId] = useState<number | null>(null);
  // 모달을 다시 열 때만 상태순으로 정렬해 해제 버튼 위치를 유지한다.
  const [order] = useState(() => {
    const rank = (friend: FriendDetail) =>
      friend.activityStatus ? statusInfo[friend.activityStatus].order : 3;
    return new Map(
      [...friends].sort((a, b) => rank(a) - rank(b)).map((friend, i) => [friend.id, i]),
    );
  });
  const sortedFriends = [...friends].sort(
    (a, b) => (order.get(a.id) ?? order.size) - (order.get(b.id) ?? order.size),
  );

  return (
    <ul>
      {sortedFriends.map((friend) => {
        const isRemoving = removingNickname === friend.nickname;
        const isConfirming = confirmingId === friend.id;
        return (
          <li
            key={friend.id}
            className={`group/friend flex min-h-16 items-center gap-3.5 rounded-2xl px-3 py-2.5 transition-colors ${isConfirming ? "bg-white/[0.06]" : "hover:bg-white/[0.04]"}`}
          >
            <Avatar src={friend.imageUrl} size={42} />
            <div className="min-w-0 flex-1">
              <p className="truncate text-[15px] font-medium">
                {friend.nickname}
              </p>
              {isConfirming ? (
                <p className="mt-0.5 text-bodySm text-white/55">
                  친구를 해제할까요?
                </p>
              ) : (
                friend.activityStatus && (
                  <FriendStatus status={friend.activityStatus} />
                )
              )}
            </div>
            {isConfirming ? (
              <div className="flex shrink-0 gap-1.5">
                <button
                  type="button"
                  autoFocus
                  onClick={() => setConfirmingId(null)}
                  disabled={isRemoving}
                  className={`${smallButtonClass} bg-white/[0.08] text-white hover:bg-white/[0.14]`}
                >
                  취소
                </button>
                <button
                  type="button"
                  onClick={() => handleRemove(friend.nickname)}
                  disabled={isRemoving}
                  className={`${smallButtonClass} bg-tomato text-white hover:brightness-115`}
                >
                  {isRemoving ? "해제 중…" : "해제"}
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmingId(friend.id)}
                aria-label={`${friend.nickname} 친구 해제`}
                className={`${smallButtonClass} text-white/40 hover:bg-white/[0.08] hover:text-[#f0a09b]`}
              >
                친구 해제
              </button>
            )}
          </li>
        );
      })}
    </ul>
  );
}
