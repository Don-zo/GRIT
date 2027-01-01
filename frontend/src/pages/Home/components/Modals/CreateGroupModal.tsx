import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Check, Copy } from "lucide-react";
import ActionButton from "@/components/ActionButton";
import Modal from "@/components/Modal";
import { groupApi } from "@/apis/domains/group/api";
import { fileApi } from "@/apis/domains/file/api";
import { QUERY_KEYS } from "@/apis/constants/queryKeys";
import { useToastContext } from "@/contexts/ToastContext";
import GroupCoverField from "./GroupCoverField";

type CreateGroupModalProps = {
  open: boolean;
  onClose: () => void;
};

export default function CreateGroupModal({
  open,
  onClose,
}: CreateGroupModalProps) {
  const [groupName, setGroupName] = useState("");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [inviteCode, setInviteCode] = useState("");
  const [isCopied, setIsCopied] = useState(false);

  const { notify } = useToastContext();
  const queryClient = useQueryClient();

  const { mutate: createNewGroup, isPending } = useMutation({
    mutationFn: async () => {
      const trimmedGroupName = groupName.trim();

      if (imageFile) {
        const imageName = await fileApi.uploadFileWithPresignedInfo(
          imageFile,
          groupApi.getPresignedInfo,
        );

        return groupApi.create({
          name: trimmedGroupName,
          imageName,
        });
      }

      return groupApi.create({
        name: trimmedGroupName,
      });
    },
    onSuccess: async (newGroup) => {
      setInviteCode(newGroup.groupCode);
      await queryClient.invalidateQueries({ queryKey: QUERY_KEYS.groups.my });
    },
    onError: (error) => {
      console.error("그룹 생성 실패", error);
      notify("그룹을 만들지 못했어요. 다시 시도해 주세요.", "error");
    },
  });

  const canSubmit = Boolean(groupName.trim()) && !isPending;

  const handleCreateGroup = () => {
    if (canSubmit) createNewGroup();
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(inviteCode);
      setIsCopied(true);
      notify("초대 코드를 복사했어요.");
    } catch {
      notify("초대 코드를 복사하지 못했어요.", "error");
    }
  };

  const handleClose = () => {
    setGroupName("");
    setImageFile(null);
    setInviteCode("");
    setIsCopied(false);
    onClose();
  };

  return (
    <Modal isOpen={open} onClose={handleClose}>
      <Modal.Overlay />
      <Modal.Content className="w-[420px]">
        <Modal.CloseButton />
        {inviteCode ? (
          <>
            <Modal.Header>
              <Modal.Title description="초대 코드를 보내서 함께 공부할 친구를 불러 보세요.">
                {groupName.trim()}, 준비됐어요
              </Modal.Title>
            </Modal.Header>
            <Modal.Body className="py-8">
              <p className="text-center text-[13px] text-white/45">초대 코드</p>
              <div
                className="mt-3 flex justify-center gap-1.5 sm:gap-2"
                aria-label={`초대 코드 ${inviteCode}`}
                role="text"
              >
                {[...inviteCode].map((character, index) => (
                  <span
                    key={index}
                    aria-hidden
                    className="grid h-14 w-11 place-items-center rounded-xl bg-white/[0.06] text-2xl font-semibold text-green-light ring-1 ring-inset ring-white/[0.05] sm:w-12"
                  >
                    {character}
                  </span>
                ))}
              </div>
            </Modal.Body>
            <Modal.Footer>
              <ActionButton tone="secondary" onClick={handleClose}>
                닫기
              </ActionButton>
              <ActionButton className="flex-[1.6]" onClick={handleCopy}>
                {isCopied ? <Check size={17} /> : <Copy size={17} />}
                {isCopied ? "복사했어요" : "코드 복사하기"}
              </ActionButton>
            </Modal.Footer>
          </>
        ) : (
          <>
            <Modal.Header>
              <Modal.Title description="최대 6명까지 함께할 수 있어요.">
                새 그룹 만들기
              </Modal.Title>
            </Modal.Header>
            <Modal.Body>
              <GroupCoverField
                name={groupName}
                disabled={isPending}
                onNameChange={setGroupName}
                onImageChange={setImageFile}
                onSubmit={handleCreateGroup}
              />
            </Modal.Body>
            <Modal.Footer>
              <ActionButton
                onClick={handleCreateGroup}
                disabled={!canSubmit}
                isPending={isPending}
              >
                그룹 만들기
              </ActionButton>
            </Modal.Footer>
          </>
        )}
      </Modal.Content>
    </Modal>
  );
}
