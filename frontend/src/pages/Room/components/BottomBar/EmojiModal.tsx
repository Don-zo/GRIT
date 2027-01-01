import type { EmojiModalProps } from "@/types/bottomBar";

export default function EmojiModal({
  open,
  reactions = [],
  onSelect,
}: EmojiModalProps) {
  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-label="이모지 보내기"
      className="absolute left-1/2 z-100 -translate-x-1/2"
      style={{ bottom: "calc(100% + 20px)" }}
    >
      <div className="relative grid auto-cols-max grid-flow-col grid-rows-2 justify-center gap-x-1 gap-y-1 rounded-2xl bg-gray-dark ring-1 ring-inset ring-white/[0.06] px-4 py-3 text-[28px] shadow-xl">
        <div
          aria-hidden
          className="absolute -bottom-2 left-1/2 -z-10 h-8 w-8 -translate-x-1/2 rotate-45 rounded-md bg-inherit"
        />

        {reactions.map((reaction) => (
          <button
            key={reaction.name}
            type="button"
            aria-label={`${reaction.emoji} 보내기`}
            className="cursor-pointer rounded-lg px-1 transition hover:scale-120 hover:bg-white/10"
            onClick={() => onSelect?.(reaction)}
          >
            {reaction.emoji}
          </button>
        ))}
      </div>
    </div>
  );
}
