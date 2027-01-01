import { useState, useEffect, useContext } from "react";
import { RoomSessionContext } from "@/contexts/RoomSessionContext";
import { useQuery, useQueryClient, useMutation } from "@tanstack/react-query";
import { useToastContext } from "@/contexts/ToastContext";
import Modal from "@/components/Modal";
import { groupApi } from "@/apis/domains/group/api";
import { fileApi } from "@/apis/domains/file/api";
import ActionButton from "@/components/ActionButton";
import ConfirmModal from "@/components/ConfirmModal";
import { QUERY_KEYS } from "@/apis/constants/queryKeys";
import GroupCoverField from "./GroupCoverField";

type GroupSettingsModalProps = {
  open: boolean;
  onClose: () => void;
  groupCode: string;
  initialName?: string;
  initialImage?: string;
};

export default function GroupSettingsModal({
  open,
  onClose,
  groupCode,
  initialName = "",
  initialImage = "",
}: GroupSettingsModalProps) {
  const [baseGroupName, setBaseGroupName] = useState(initialName);
  const [baseGroupImage, setBaseGroupImage] = useState(initialImage);
  const [groupName, setGroupName] = useState(initialName);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [isImageRemoved, setIsImageRemoved] = useState(false);
  const [isLeaveConfirmOpen, setIsLeaveConfirmOpen] = useState(false);

  const { notify } = useToastContext();
  const session = useContext(RoomSessionContext);

  const { data: groupInfo } = useQuery({
    queryKey: QUERY_KEYS.groups.detail(groupCode),
    queryFn: () => groupApi.getMyGroup(groupCode),
    enabled: open && !!groupCode,
  });

  useEffect(() => {
    if (!open || !groupInfo) return;
    if (imageFile || isImageRemoved) return;

    setBaseGroupName(groupInfo.name);
    setBaseGroupImage(groupInfo.imageUrl ?? "");
    setGroupName(groupInfo.name);
    setImageFile(null);
  }, [open, groupInfo, imageFile, isImageRemoved]);

  const handleClose = () => {
    setGroupName(baseGroupName);
    setImageFile(null);
    setIsImageRemoved(false);
    onClose();
  };

  const queryClient = useQueryClient();

  const { mutate: updateGroup, isPending: isGroupInfoSaving } =
    useMutation({
      mutationFn: async () => {
        const trimmedGroupName = groupName.trim();
        if (imageFile) {
          const imageName = await fileApi.uploadFileWithPresignedInfo(
            imageFile,
            groupApi.getPresignedInfo,
          );
          return groupApi.update(groupCode, {
            name: trimmedGroupName,
            imageName,
          });
        }
        const payload: { name: string; imageName?: string | null } = {
          name: trimmedGroupName,
        };
        if (isImageRemoved) {
          payload.imageName = null;
        }
        return groupApi.update(groupCode, payload);
      },

      onSuccess: async () => {
        await queryClient.invalidateQueries({
          queryKey: QUERY_KEYS.groups.detail(groupCode),
        });
        await queryClient.invalidateQueries({
          queryKey: QUERY_KEYS.groups.my,
        });
        handleClose();
        notify("그룹 정보를 저장했어요.");
      },

      onError: (error) => {
        console.error("그룹 정보 수정 실패:", error);
        notify("그룹 정보를 저장하지 못했어요. 다시 시도해 주세요.", "error");
      },
    });

  const handleSave = () => {
    if (groupName.trim() && !isGroupInfoSaving) updateGroup();
  };

  const { mutate: signoutGroup, isPending: isGroupSignoutPending } =
    useMutation({
      mutationFn: async () => {
        await groupApi.signout(groupCode);
      },
      onSuccess: async () => {
        if (session?.groupCode === groupCode) session.leave();
        await queryClient.invalidateQueries({ queryKey: QUERY_KEYS.groups.my });
        await queryClient.invalidateQueries({
          queryKey: QUERY_KEYS.groups.detail(groupCode),
        });
        setIsLeaveConfirmOpen(false);
        handleClose();
        notify("그룹에서 나왔어요.");
      },
      onError: (error) => {
        console.error("그룹 탈퇴 실패:", error);
        notify("그룹에서 나가지 못했어요. 다시 시도해 주세요.", "error");
      },
    });

  return (
    <>
      <Modal isOpen={open} onClose={handleClose}>
        <Modal.Overlay />
        <Modal.Content className="w-[420px]">
          <Modal.CloseButton />
          <Modal.Header>
            <Modal.Title>그룹 설정</Modal.Title>
          </Modal.Header>
          <Modal.Body>
            <GroupCoverField
              name={groupName}
              initialImage={baseGroupImage}
              disabled={isGroupInfoSaving}
              onNameChange={setGroupName}
              onImageChange={(file) => {
                setImageFile(file);
                setIsImageRemoved(file === null);
              }}
              onSubmit={handleSave}
            />
          </Modal.Body>
          <Modal.Footer className="flex-col !gap-1 !pb-4">
            <ActionButton
              className="w-full"
              onClick={handleSave}
              disabled={!groupName.trim()}
              isPending={isGroupInfoSaving}
            >
              저장하기
            </ActionButton>
            <button
              type="button"
              onClick={() => setIsLeaveConfirmOpen(true)}
              disabled={isGroupInfoSaving}
              className="h-11 cursor-pointer rounded-xl text-bodyMd text-white/45 outline-none transition-colors hover:text-[#f0a09b] focus-visible:text-[#f0a09b] disabled:opacity-50"
            >
              그룹 탈퇴하기
            </button>
          </Modal.Footer>
        </Modal.Content>
      </Modal>
      <ConfirmModal
        open={open && isLeaveConfirmOpen}
        title={`${baseGroupName}에서 탈퇴할까요?`}
        description="내 그룹 목록에서 사라져요. 다시 들어오려면 초대 코드가 필요해요."
        confirmLabel="탈퇴하기"
        tone="danger"
        isPending={isGroupSignoutPending}
        onConfirm={() => signoutGroup()}
        onCancel={() => setIsLeaveConfirmOpen(false)}
      />
    </>
  );
}
