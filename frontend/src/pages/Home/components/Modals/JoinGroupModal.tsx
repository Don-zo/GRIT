import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { isAxiosError } from "axios";
import { useToastContext } from "@/contexts/ToastContext";
import ActionButton from "@/components/ActionButton";
import Modal from "@/components/Modal";
import { groupApi } from "@/apis/domains/group/api";
import { QUERY_KEYS } from "@/apis/constants/queryKeys";
import type { Group } from "@/apis/domains/group/type";

type JoinGroupModalProps = {
  open: boolean;
  onClose: () => void;
};

const CODE_LENGTH = 6;

export default function JoinGroupModal({ open, onClose }: JoinGroupModalProps) {
  const [inviteCode, setInviteCode] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  const { notify } = useToastContext();
  const queryClient = useQueryClient();

  const handleClose = () => {
    setInviteCode("");
    setErrorMessage("");
    onClose();
  };

  const { mutate: joinGroup, isPending } = useMutation({
    mutationFn: (groupCode: string) => groupApi.join(groupCode),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: QUERY_KEYS.groups.my });
      handleClose();
      notify("그룹에 참여했어요.");
    },
    onError: (error, groupCode) => {
      console.log("그룹 참여 실패", error);

      const status = isAxiosError(error) ? error.response?.status : undefined;
      if (status === 404) {
        setErrorMessage("이 코드의 그룹을 찾을 수 없어요. 코드를 확인해 주세요.");
      } else if (status === 409) {
        const isJoined = queryClient
          .getQueryData<Group[]>(QUERY_KEYS.groups.my)
          ?.some((group) => group.groupCode === groupCode);
        setErrorMessage(
          isJoined
            ? "이미 참여 중인 그룹이에요."
            : "그룹이 꽉 찼어요. 최대 6명까지 참여할 수 있어요.",
        );
      } else {
        setErrorMessage("그룹에 참여하지 못했어요. 다시 시도해 주세요.");
      }
    },
  });

  const canSubmit = inviteCode.length === CODE_LENGTH && !isPending;

  const handleJoinNewGroup = () => {
    if (!canSubmit) return;
    setErrorMessage("");
    joinGroup(inviteCode);
  };

  return (
    <Modal isOpen={open} onClose={handleClose}>
      <Modal.Overlay />
      <Modal.Content className="w-[420px]">
        <Modal.CloseButton />
        <Modal.Header>
          <Modal.Title description="친구에게 받은 초대 코드 6자리를 입력해 주세요.">
            그룹 참여하기
          </Modal.Title>
        </Modal.Header>

        <Modal.Body className="py-8">
          <label className="group/code relative flex cursor-text justify-center gap-1.5 sm:gap-2">
            <input
              type="text"
              value={inviteCode}
              autoFocus
              autoComplete="off"
              autoCapitalize="characters"
              spellCheck={false}
              aria-label="초대 코드"
              aria-invalid={Boolean(errorMessage) || undefined}
              aria-describedby="join-group-error"
              disabled={isPending}
              onChange={(event) => {
                setInviteCode(
                  event.target.value
                    .replace(/[^a-zA-Z0-9]/g, "")
                    .toUpperCase()
                    .slice(0, CODE_LENGTH),
                );
                setErrorMessage("");
              }}
              onKeyDown={(event) => {
                if (event.key === "Enter") handleJoinNewGroup();
              }}
              className="absolute inset-0 z-10 h-full w-full cursor-text bg-transparent text-base text-transparent caret-transparent outline-none selection:bg-transparent"
            />
            {Array.from({ length: CODE_LENGTH }, (_, index) => {
              const isCurrent =
                index === Math.min(inviteCode.length, CODE_LENGTH - 1);
              return (
                <span
                  key={index}
                  aria-hidden
                  className={`grid h-14 w-11 place-items-center rounded-xl bg-white/[0.06] text-2xl font-semibold ring-1 ring-inset transition sm:w-12 ${
                    errorMessage
                      ? "text-[#f0a09b] ring-[#f0a09b]/50"
                      : `text-green-light ring-white/[0.05] ${isCurrent ? "group-focus-within/code:bg-white/10 group-focus-within/code:ring-green-normal/70" : ""}`
                  }`}
                >
                  {inviteCode[index]}
                </span>
              );
            })}
          </label>
          <p
            id="join-group-error"
            role="status"
            className="mt-4 min-h-5 break-keep text-center text-[13px] text-[#f0a09b]"
          >
            {errorMessage}
          </p>
        </Modal.Body>
        <Modal.Footer>
          <ActionButton
            onClick={handleJoinNewGroup}
            disabled={!canSubmit}
            isPending={isPending}
          >
            참여하기
          </ActionButton>
        </Modal.Footer>
      </Modal.Content>
    </Modal>
  );
}
