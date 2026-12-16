import type { FriendDetail } from "@/apis/domains/friend/type";
import FriendStatus from "../FriendStatus";
import { statusInfo } from "../friendStatusInfo";
import { User } from "lucide-react";
import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useToastContext } from "@/contexts/ToastContext";
import Modal from "@/components/Modal";
import { friendApi } from "@/apis/domains/friend/api";
import { QUERY_KEYS } from "@/apis/constants/queryKeys";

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
      notify("친구가 해제되었습니다.", "success");
    },
    onError: (error) => {
      console.log("친구 해제 실패", error);
      notify("친구 해제에 실패했습니다.", "error");
    },
  });

  const handleRemove = async (nickname: string) => {
    const ok = window.confirm(`${nickname} 님을 친구 목록에서 해제할까요?`); //TODO: confirm 모달
    if (!ok) return;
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
      <Modal.Content>
        <Modal.CloseButton />
        <Modal.Header className="flex flex-col items-center text-center">
          <Modal.Title size="sm" />
          <p className="mt-2 text-sm font-medium text-[#D6FDE5]">친구 관리</p>
        </Modal.Header>

        <Modal.Body className="max-h-[min(400px,56vh)] overflow-y-auto pb-10">
          {isLoading && (
            <p className="mt-6 text-center text-sm text-[#D6FDE5]/80">
              불러오는 중…
            </p>
          )}
          {isLoadingError && (
            <div className="mt-6 text-center">
              <p className="text-sm text-red-300">
                목록을 불러오지 못했습니다.
              </p>
              <button
                type="button"
                onClick={() => refetch()}
                className="mt-2 text-sm text-[#82C397] underline"
              >
                다시 시도
              </button>
            </div>
          )}
          {!isLoading && !isLoadingError && friends.length === 0 && (
            <p className="mt-6 text-center text-sm text-[#D6FDE5]/80">
              등록된 친구가 없습니다.
            </p>
          )}
          {open && friends.length > 0 && (
            <FriendList
              friends={friends}
              removingNickname={removingNickname}
              handleRemove={handleRemove}
            />
          )}
          {isRefetchError && (
            <p role="status" className="mt-2 text-center text-xs text-amber-200">
              갱신에 실패해 이전 목록을 표시하고 있어요.
            </p>
          )}
        </Modal.Body>
      </Modal.Content>
    </Modal>
  );
}

function FriendList({
  friends,
  removingNickname,
  handleRemove,
}: {
  friends: FriendDetail[];
  removingNickname: string | null;
  handleRemove: (nickname: string) => void;
}) {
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
    <ul className="mx-auto mt-3 w-full max-w-[320px]">
      {sortedFriends.map((friend) => {
        const isRemoving = removingNickname === friend.nickname;
        return (
          <li
            key={friend.id}
            className="flex items-center justify-between py-2.5"
          >
            <div className="flex min-w-0 items-center gap-3 pr-3">
              <div className="grid h-10 w-10 shrink-0 place-items-center overflow-hidden rounded-xl bg-[#3E7358]">
                {friend.imageUrl ? (
                  <img
                    src={friend.imageUrl}
                    alt={friend.nickname}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <User size={20} className="text-white" />
                )}
              </div>
              <div className="flex min-w-0 flex-col gap-0.5">
                <span className="truncate text-sm font-medium text-[#D6FDE5]">
                  {friend.nickname}
                </span>
                {friend.activityStatus && <FriendStatus status={friend.activityStatus} />}
              </div>
            </div>
            <button
              type="button"
              onClick={() => handleRemove(friend.nickname)}
              disabled={isRemoving}
              className="shrink-0 rounded-lg border border-red-500/30
                          px-3 py-1.5 text-xs font-medium text-red-400
                          transition
                          hover:bg-red-500/10
                          hover:border-red-500
                          hover:text-red-300
                          active:scale-95
                          disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isRemoving ? "해제 중…" : "친구 해제"}
            </button>
          </li>
        );
      })}
    </ul>
  );
}
