import CloverIcon from "./CloverIcon";
import { useState } from "react";
import { Check, X } from "lucide-react";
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
    <div role="dialog" aria-label="내 상태"
      className="absolute z-100 bottom-20 left-1/2 -translate-x-1/2 w-72 max-w-[calc(100vw-3rem)] rounded-2xl border border-white/20 bg-gray-dark text-white shadow-xl">
      <div aria-hidden className="absolute left-1/2 -bottom-2 -z-10 size-4 -translate-x-1/2 rotate-45 border-b border-r border-white/20 bg-inherit" />
      <form className="max-h-[calc(100dvh-8rem)] overflow-y-auto rounded-2xl bg-inherit p-3 text-sm"
        onSubmit={(event) => {
          event.preventDefault();
          if (canSave) onSelect(selected, minutes);
        }}>
        <div className="mb-2 flex items-center gap-2 pl-2 font-semibold">
          <span className="text-green-normal"><CloverIcon size={16} /></span>
          내 상태
          <button type="button" aria-label="닫기" className="ml-auto p-1.5 text-white/70 hover:text-white" onClick={onClose}>
            <X size={16} />
          </button>
        </div>
        <fieldset disabled={saving}>
          <div className="h-40 snap-y snap-mandatory overflow-y-auto overscroll-contain [scrollbar-width:thin]">
            {STATUS_OPTIONS.map(({ code, label, icon: Icon }) => (
              <button key={code} type="button" aria-pressed={selected === code}
                className="flex h-10 w-full snap-start items-center gap-4 rounded-lg px-4 hover:bg-white/5 aria-pressed:bg-green-normal/15 aria-pressed:text-green-normal"
                onClick={() => setChosen(code)}>
                <Icon size={20} strokeWidth={1.6} />
                {label}
                {selected === code && <Check size={16} className="ml-auto" />}
              </button>
            ))}
          </div>
          <div className="mx-1 mt-2 border-t border-white/10 pt-3 text-xs">
            <p className="mb-2 flex justify-between text-white/75">
              복귀 예정 시간 (선택)
              <span aria-live="polite" className="text-green-normal">
                {validMinutes && minutes ? minutes + "분 후" : ""}
              </span>
            </p>
            <div className="flex gap-1.5">
              {durations.map((item) => (
                <button key={item} type="button" aria-pressed={duration === item}
                  className={`grow cursor-pointer rounded-lg border py-2 transition-colors ${duration === item
                    ? "border-green-normal bg-green-normal font-semibold text-gray-dark"
                    : "border-white/15 bg-white/5 hover:border-white/40"
                  }`}
                  onClick={() => setDuration(duration === item ? undefined : item)}>
                  {typeof item === "number" ? item + "분" : item}
                </button>
              ))}
            </div>
            {duration === "직접 설정" && (
              <label className="mt-2 flex items-center gap-2">
                <input type="number" aria-label="복귀까지 남은 분" min={1} max={1440}
                  required placeholder="1~1440" value={custom}
                  onChange={(event) => setCustom(event.target.value)}
                  className="min-w-0 flex-1 rounded-lg border border-white/20 p-2" />
                분 후
              </label>
            )}
          </div>
          <button type="submit" disabled={!canSave}
            className="mt-4 h-10 w-full rounded-xl bg-green-normal font-bold text-gray-dark disabled:opacity-40">
            {saving ? "저장 중…" : !selected ? "상태를 선택해 주세요" : !validMinutes
              ? "1~1440분 사이로 입력해 주세요" : selected === "RESTING" ? "휴식 시작" : "상태 설정"}
          </button>
          {current && (
            <button type="button" className="mt-2 w-full py-1 text-xs text-white/70 hover:text-white"
              onClick={() => onSelect("")}>
              상태 해제
            </button>
          )}
        </fieldset>
      </form>
    </div>
  );
}
