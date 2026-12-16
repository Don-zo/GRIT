import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Copy } from "lucide-react";
import Modal from "@/components/Modal";
import { groupApi } from "@/apis/domains/group/api";
import { fileApi } from "@/apis/domains/file/api";
import { ImageUploader } from "@/components/ImageUploader";
import { QUERY_KEYS } from "@/apis/constants/queryKeys";
import { useToastContext } from "@/contexts/ToastContext";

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

  const { notify } = useToastContext();
  const queryClient = useQueryClient();

  const { mutateAsync: createNewGroup, isPending } = useMutation({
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
      notify("새로운 그룹이 생성되었습니다.", "success");
    },
    onError: (error) => {
      console.error("그룹 생성 실패", error);
      notify("그룹 생성에 실패했습니다. 다시 시도해주세요.", "error");
    },
  });

  const isCreated = Boolean(inviteCode);

  const handleCreateGroup = () => {
    if (isCreated) return;

    if (!groupName.trim()) {
      alert("그룹 이름을 입력해주세요");
      return;
    }

    return createNewGroup();
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(inviteCode);
      notify("그룹 코드가 복사되었습니다.", "success");
    } catch {
      notify("그룹 코드 복사에 실패했습니다.", "error");
    }
  };

  const handleClose = () => {
    setGroupName("");
    setImageFile(null);
    setInviteCode("");
    onClose();
  };

  return (
    <Modal isOpen={open} onClose={handleClose}>
      <Modal.Overlay />
      <Modal.Content>
        <Modal.CloseButton />

        <Modal.Header className="flex flex-col items-center">
          <Modal.Title />
        </Modal.Header>

        <Modal.Body className="flex flex-col items-center pb-8">
          <ImageUploader size={140} onImageChange={setImageFile} />
          <div className="mx-auto mt-6 w-full max-w-[320px]">
            <label className="mb-2 block text-sm font-medium text-[#D6FDE5]">
              그룹 이름
            </label>

            <input
              type="text"
              value={groupName}
              onChange={(e) => setGroupName(e.target.value)}
              className="h-12 w-full rounded-lg bg-white px-4 text-sm text-gray-900 outline-none"
              placeholder="그룹 이름을 입력하세요"
            />

            <button
              type="button"
              onClick={handleCreateGroup}
              disabled={isPending || isCreated || !groupName.trim()}
              className="mt-3 h-12 w-full rounded-lg bg-[#3E7358] text-base font-semibold text-[#EDFFF4] enabled:hover:bg-emerald-800 transition disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isPending ? "생성 중..." : "그룹 생성하기"}
            </button>

            <p className="mt-4 text-center text-sm font-medium text-[#D6FDE5]">
              그룹에 참여 가능한 인원은 최대 6명입니다.
            </p>
          </div>

          {inviteCode && (
            <div className="mt-4 flex items-center gap-1 rounded-xl bg-white px-3 py-1.5">
              <span className="text-sm font-bold text-[#3E7358]">
                {inviteCode}
              </span>

              <button
                type="button"
                onClick={handleCopy}
                className="grid h-8 w-8 place-items-center rounded-lg cursor-pointer"
                aria-label="초대코드 복사"
                title="복사"
              >
                <Copy size={18} className="text-[#3E7358]" />
              </button>
            </div>
          )}
        </Modal.Body>
      </Modal.Content>
    </Modal>
  );
}
