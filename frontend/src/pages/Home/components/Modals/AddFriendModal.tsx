import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { isAxiosError } from "axios";
import { useToastContext } from "@/contexts/ToastContext";
import { friendApi } from "@/apis/domains/friend/api";
import { QUERY_KEYS } from "@/apis/constants/queryKeys";
import ActionButton from "@/components/ActionButton";
import { FormInput } from "@/components/FormInput";
import Modal from "@/components/Modal";

type AddFriendModalProps = {
  open: boolean;
  onClose: () => void;
};

const ERROR_MESSAGES: Record<number, string> = {
  400: "내 닉네임은 친구로 추가할 수 없어요.",
  404: "이 닉네임을 쓰는 사람을 찾을 수 없어요.",
  409: "이미 친구로 추가한 사람이에요.",
};

export default function AddFriendModal({ open, onClose }: AddFriendModalProps) {
  const [friendNickname, setFriendNickname] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  const { notify } = useToastContext();
  const queryClient = useQueryClient();

  const handleClose = () => {
    setFriendNickname("");
    setErrorMessage("");
    onClose();
  };

  const { mutate: addFriend, isPending } = useMutation({
    mutationFn: (nickname: string) => friendApi.addFriend(nickname),
    onSuccess: async (_, nickname) => {
      await queryClient.invalidateQueries({ queryKey: QUERY_KEYS.friend.all });
      handleClose();
      notify(`${nickname} 님과 친구가 됐어요.`);
    },
    onError: (error) => {
      console.log("친구 추가 실패", error);
      const status = isAxiosError(error) ? error.response?.status : undefined;
      setErrorMessage(
        ERROR_MESSAGES[status ?? 0] ??
          "친구를 추가하지 못했어요. 다시 시도해 주세요.",
      );
    },
  });

  const trimmedNickname = friendNickname.trim();

  const handleSubmit = () => {
    if (!trimmedNickname || isPending) return;
    setErrorMessage("");
    addFriend(trimmedNickname);
  };

  return (
    <Modal isOpen={open} onClose={handleClose}>
      <Modal.Overlay />
      <Modal.Content className="w-[420px]">
        <Modal.CloseButton />
        <Modal.Header>
          <Modal.Title description="닉네임으로 친구를 찾아 공부하는 모습을 함께 봐요.">
            친구 추가하기
          </Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <FormInput
            label="친구 닉네임"
            value={friendNickname}
            autoFocus
            autoComplete="off"
            maxLength={10}
            disabled={isPending}
            placeholder="닉네임을 정확히 입력해 주세요"
            hint={errorMessage}
            hintTone={errorMessage ? "error" : "default"}
            onChange={(event) => {
              setFriendNickname(event.target.value);
              setErrorMessage("");
            }}
            onKeyDown={(event) => {
              if (event.key === "Enter" && !event.nativeEvent.isComposing) {
                handleSubmit();
              }
            }}
          />
        </Modal.Body>
        <Modal.Footer>
          <ActionButton
            onClick={handleSubmit}
            disabled={!trimmedNickname}
            isPending={isPending}
          >
            친구 추가하기
          </ActionButton>
        </Modal.Footer>
      </Modal.Content>
    </Modal>
  );
}
