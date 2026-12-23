import { getStatus } from "@/utils/roomStatus";

export default function StatusLabel({ message, compact = false }: {
  message: string;
  compact?: boolean;
}) {
  const status = getStatus(message);
  if (!status) return null;
  const { icon: Icon, label } = status;

  if (compact) {
    return (
      <span className="grid size-8 shrink-0 place-items-center rounded-full bg-gray-dark" title={label}>
        <Icon aria-hidden className="size-5" strokeWidth={1.5} />
        <span className="sr-only">{label}</span>
      </span>
    );
  }

  return (
    <span className="flex flex-col items-center gap-2 text-[13px] leading-[18px]">
      <Icon aria-hidden size={24} strokeWidth={1.75} className="shrink-0" />
      <span className="truncate">{label}</span>
    </span>
  );
}
