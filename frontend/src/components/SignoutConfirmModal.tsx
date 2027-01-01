import ConfirmModal from "@/components/ConfirmModal";

type SignoutConfirmModalProps = {
  open: boolean;
  isPending: boolean;
  onConfirm: () => void;
  onCancel: () => void;
};

export default function SignoutConfirmModal(props: SignoutConfirmModalProps) {
  return (
    <ConfirmModal
      {...props}
      title="정말 탈퇴할까요?"
      description="계정이 삭제되고, 탈퇴 후에는 되돌릴 수 없어요."
      confirmLabel="탈퇴하기"
      tone="danger"
    />
  );
}
