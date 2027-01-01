import { useState } from "react";
import { X } from "lucide-react";
import { parseStatus, STATUS_OPTIONS } from "@/utils/roomStatus";

type StatusModalProps = {
  current: string;
  saving: boolean;
  onClose: () => void;
  onSelect: (message: string, minutes?: number) => void;
};

const durations = [5, 10, 30, "직접 설정"] as const;

export default function StatusModal({ current, saving, onClose, onSelect }: StatusModalProps) {
  const { code, returnMinutes: saved } = parseStatus(current);
  const preset = durations.find((item) => item === saved);
  const [chosen, setChosen] = useState(code);
  const [duration, setDuration] = useState<(typeof durations)[number] | undefined>(
    preset ?? (saved ? "직접 설정" : undefined),
  );
  const [custom, setCustom] = useState(saved && !preset ? String(saved) : "");
  const selected = chosen || (duration ? "RESTING" : "");
  const minutes = duration === "직접 설정" ? Number(custom) : duration;
  const validMinutes = minutes === undefined ||
    (Number.isInteger(minutes) && minutes >= 1 && minutes <= 1440);
  const canSave = Boolean(selected) && validMinutes && !saving;

  return (
    <div
      role="dialog"
      aria-label="내 상태"
      className="absolute bottom-20 left-1/2 z-100 w-84 max-w-[calc(100vw-3rem)] -translate-x-1/2 rounded-2xl bg-gray-dark text-white shadow-xl ring-1 ring-inset ring-white/[0.06]"
    >
      <div
        aria-hidden
        className="absolute -bottom-1.5 left-1/2 size-4 -translate-x-1/2 rotate-45 rounded-sm bg-inherit"
      />
      <form
        className="relative max-h-[calc(100dvh-8rem)] overflow-y-auto rounded-2xl px-5 pb-5 pt-4 text-sm"
        onSubmit={(event) => {
          event.preventDefault();
          if (canSave) onSelect(selected, minutes);
        }}
      >
        <div className="flex items-center justify-between">
          <span className="text-bodyLg font-semibold">내 상태</span>
          <button
            type="button"
            aria-label="닫기"
            className="-mr-1.5 grid h-8 w-8 cursor-pointer place-items-center rounded-full text-white/50 transition hover:bg-white/10 hover:text-white"
            onClick={onClose}
          >
            <X size={18} strokeWidth={1.75} />
          </button>
        </div>
        <fieldset disabled={saving}>
          <div className="-mx-2 mt-3 grid grid-cols-4 gap-1">
            {STATUS_OPTIONS.map(({ code, label, icon: Icon }) => (
              <button
                key={code}
                type="button"
                aria-pressed={selected === code}
                className="flex h-19 cursor-pointer flex-col items-center justify-center gap-2 rounded-xl text-white/65 outline-none transition hover:bg-white/[0.06] hover:text-white focus-visible:ring-2 focus-visible:ring-green-normal aria-pressed:bg-green-normal/15 aria-pressed:text-green-normal"
                onClick={() => setChosen(code)}
              >
                <Icon size={22} strokeWidth={1.5} />
                <span className="whitespace-nowrap text-bodySm">{label}</span>
              </button>
            ))}
          </div>
          <div className="mt-4">
            <p className="flex justify-between text-bodySm text-white/50">
              언제 돌아오나요? (선택)
              <span aria-live="polite" className="text-green-normal">
                {validMinutes && minutes ? minutes + "분 후" : ""}
              </span>
            </p>
            <div className="mt-2.5 flex gap-1.5">
              {durations.map((item) => (
                <button
                  key={item}
                  type="button"
                  aria-pressed={duration === item}
                  className="h-8 grow cursor-pointer rounded-full bg-white/[0.07] text-[13px] text-white/80 outline-none transition hover:bg-white/[0.12] focus-visible:ring-2 focus-visible:ring-green-normal aria-pressed:bg-green-normal aria-pressed:font-semibold aria-pressed:text-green-darkest"
                  onClick={() =>
                    setDuration(duration === item ? undefined : item)
                  }
                >
                  {typeof item === "number" ? item + "분" : item}
                </button>
              ))}
            </div>
            {duration === "직접 설정" && (
              <label className="mt-2.5 flex h-10 items-center rounded-xl bg-white/[0.06] pr-4 text-white/50 ring-1 ring-inset ring-white/[0.05] focus-within:ring-green-normal/60">
                <input
                  type="number"
                  aria-label="복귀까지 남은 분"
                  min={1}
                  max={1440}
                  required
                  autoFocus
                  placeholder="1~1440"
                  value={custom}
                  onChange={(event) => setCustom(event.target.value)}
                  className="h-full min-w-0 flex-1 bg-transparent px-4 text-white outline-none [appearance:textfield] placeholder:text-white/30 [&::-webkit-inner-spin-button]:appearance-none"
                />
                분 후
              </label>
            )}
          </div>
          <button
            type="submit"
            disabled={!canSave}
            className="mt-5 h-11 w-full cursor-pointer rounded-xl bg-green-semidark font-semibold outline-none transition enabled:hover:brightness-115 focus-visible:ring-2 focus-visible:ring-green-normal disabled:cursor-not-allowed disabled:bg-white/[0.07] disabled:text-white/45"
          >
            {saving
              ? "저장 중…"
              : !selected
                ? "상태를 선택해 주세요"
                : !validMinutes
                  ? "1~1440분 사이로 입력해 주세요"
                  : selected === "RESTING"
                    ? "휴식 시작"
                    : "상태 설정"}
          </button>
          {current && (
            <button
              type="button"
              className="mt-2 h-8 w-full cursor-pointer text-[13px] text-white/50 transition hover:text-white"
              onClick={() => onSelect("")}
            >
              상태 해제
            </button>
          )}
        </fieldset>
      </form>
    </div>
  );
}
