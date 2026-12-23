import { STATUS_OPTIONS } from "@/utils/roomStatus";
import StatusLabel from "../StatusLabel";

type StatusModalProps = {
  current: string;
  onSelect: (message: string) => void;
};

export default function StatusModal({ current, onSelect }: StatusModalProps) {
  return (
    <div
      role="dialog"
      aria-label="상태 메시지"
      className="absolute z-100 bottom-20 left-1/2 -translate-x-1/2 w-[31rem] max-w-[calc(100vw-6rem)] rounded-xl bg-gray-dark text-white shadow-xl"
    >
      <div aria-hidden className="absolute left-1/2 -bottom-1.5 -z-10 size-8 -translate-x-1/2 rotate-45 rounded-md bg-inherit" />
      <div className="max-h-[calc(100dvh-8rem)] overflow-y-auto rounded-xl bg-inherit p-4">
        <div className="grid grid-cols-4 gap-2">
          {STATUS_OPTIONS.map(({ code }) => (
            <button
              key={code}
              type="button"
              aria-pressed={current === code}
              className="grid place-items-center rounded-xl border border-white/20 px-3 pt-[17px] pb-[12px] transition-colors hover:bg-green-normal/10 focus-visible:bg-green-normal/10 aria-pressed:bg-green-semidark"
              onClick={() => onSelect(code)}
            >
              <StatusLabel message={code} />
            </button>
          ))}
        </div>
        {current && (
          <button
            type="button"
            className="mt-3 ml-auto block text-sm text-white/80 hover:text-white hover:underline"
            onClick={() => onSelect("")}
          >
            상태 해제
          </button>
        )}
      </div>
    </div>
  );
}
