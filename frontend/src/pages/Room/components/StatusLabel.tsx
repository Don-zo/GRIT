import { getStatus } from "@/utils/roomStatus";

export default function StatusLabel({ message, compact = false }: {
  message: string;
  compact?: boolean;
}) {
  const status = getStatus(message);
  if (!status) return null;
  const { icon: Icon, label } = status;

  return (
    <span
      className={`flex items-center ${compact ? "ml-1 min-w-0 gap-1.5 text-sm" : "flex-col gap-2 text-[13px] leading-[18px]"}`}
      title={compact ? label : undefined}
    >
      <Icon aria-hidden size={compact ? 16 : 24} strokeWidth={1.75} className="shrink-0" />
      <span className="truncate">{label}</span>
    </span>
  );
}
