import ConfirmModal from "@/components/ConfirmModal";

type OtherRoomConfirmModalProps = {
  open: boolean;
  onConfirm: () => void;
  onCancel: () => void;
  isPending?: boolean;
};

export default function OtherRoomConfirmModal(
  props: OtherRoomConfirmModalProps,
) {
  return (
    <ConfirmModal
      {...props}
      title="이미 다른 방에 있어요"
      description="지금 있는 방에서 나가고 이 방으로 들어갈까요?"
      confirmLabel="나가고 입장하기"
    />
  );
}
