type ModalListStateProps = {
  message: string;
  onRetry?: () => void;
};

export default function ModalListState({
  message,
  onRetry,
}: ModalListStateProps) {
  return (
    <div className="flex flex-col items-center gap-3 py-10 text-center text-bodyMd text-white/50">
      <p className="break-keep">{message}</p>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="cursor-pointer rounded-full bg-white/[0.07] px-4 py-1.5 text-white/85 transition hover:bg-white/[0.12]"
        >
          다시 시도
        </button>
      )}
    </div>
  );
}
