import ActionButton from "@/components/ActionButton";
import Modal from "@/components/Modal";

type ConfirmModalProps = {
  open: boolean;
  title: string;
  description: string;
  confirmLabel: string;
  tone?: "primary" | "danger";
  isPending?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
};

export default function ConfirmModal({
  open,
  title,
  description,
  confirmLabel,
  tone = "primary",
  isPending = false,
  onConfirm,
  onCancel,
}: ConfirmModalProps) {
  return (
    <Modal isOpen={open} onClose={onCancel}>
      <Modal.Overlay />
      <Modal.Content className="w-[380px]">
        <Modal.Header className="!pr-6 sm:!pr-7">
          <Modal.Title description={description}>{title}</Modal.Title>
        </Modal.Header>
        <Modal.Footer className="pt-7">
          <ActionButton
            tone="secondary"
            onClick={onCancel}
            disabled={isPending}
          >
            취소
          </ActionButton>
          <ActionButton tone={tone} onClick={onConfirm} isPending={isPending}>
            {confirmLabel}
          </ActionButton>
        </Modal.Footer>
      </Modal.Content>
    </Modal>
  );
}
