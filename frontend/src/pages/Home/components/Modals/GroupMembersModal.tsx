import { useQuery } from "@tanstack/react-query";
import Avatar from "@/components/Avatar";
import Modal from "@/components/Modal";
import { groupApi } from "@/apis/domains/group/api";
import { sortGroupMembersWithMeFirst } from "@/apis/domains/group/mappers";
import { QUERY_KEYS } from "@/apis/constants/queryKeys";
import GroupCodeBadge from "@/pages/Home/components/GroupSection/GroupCodeBadge";
import ModalListState from "./ModalListState";

type GroupMembersModalProps = {
  open: boolean;
  onClose: () => void;
  groupCode: string;
  groupName: string;
};

const MAX_MEMBERS = 6;

export default function GroupMembersModal({
  open,
  onClose,
  groupCode,
  groupName,
}: GroupMembersModalProps) {
  const {
    data: members = [],
    isLoading,
    isError,
    refetch,
  } = useQuery({
    queryKey: QUERY_KEYS.groups.members(groupCode),
    queryFn: () => groupApi.getGroupMembers(groupCode),
    enabled: open,
  });

  const isLoaded = !isLoading && !isError;
  const sortedMembers = sortGroupMembersWithMeFirst(members);
  const emptySeats = MAX_MEMBERS - members.length;

  return (
    <Modal isOpen={open} onClose={onClose}>
      <Modal.Overlay />
      <Modal.Content className="w-[420px]">
        <Modal.CloseButton />
        <Modal.Header>
          <Modal.Title
            description={
              isLoaded ? `${members.length}명이 함께하고 있어요.` : undefined
            }
          >
            {groupName} 멤버
          </Modal.Title>
        </Modal.Header>

        <Modal.Body>
          {isLoading && <ModalListState message="불러오는 중이에요…" />}
          {isError && (
            <ModalListState
              message="멤버를 불러오지 못했어요."
              onRetry={refetch}
            />
          )}
          {isLoaded && (
            <ul className="grid grid-cols-3 gap-x-3 gap-y-6">
              {sortedMembers.map((member) => (
                <li
                  key={member.id}
                  className="flex min-w-0 flex-col items-center gap-2.5"
                >
                  <span
                    className={`rounded-full p-[3px] ring-2 ${member.me ? "ring-green-normal" : "ring-transparent"}`}
                  >
                    <Avatar src={member.imageUrl} size={60} />
                  </span>
                  <span className="max-w-full truncate text-bodyMd">
                    {member.nickname}
                    {member.me && (
                      <span className="text-green-normal"> (나)</span>
                    )}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </Modal.Body>
        {isLoaded && emptySeats > 0 && (
          <div className="mx-6 mb-6 flex items-center justify-between gap-3 border-t border-white/[0.08] pt-5 text-bodyMd text-white/60 sm:mx-7">
            {emptySeats}자리 남았어요. 친구를 불러 볼까요?
            <GroupCodeBadge groupCode={groupCode} />
          </div>
        )}
      </Modal.Content>
    </Modal>
  );
}
