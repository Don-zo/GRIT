import ToggleBtn from "@/components/ToggleBtn";

type RoomSettingsModalProps = {
  open: boolean;
  isBackgroundBlurEnabled: boolean;
  onToggleBackgroundBlur: (enabled: boolean) => void;
};

export default function RoomSettingsModal({
  open,
  isBackgroundBlurEnabled,
  onToggleBackgroundBlur,
}: RoomSettingsModalProps) {
  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-label="설정"
      className="absolute right-0 z-60"
      style={{ top: "calc(100% + 12px)" }}
    >
      <div className="relative w-[280px] rounded-2xl bg-gray-dark ring-1 ring-inset ring-white/[0.06] px-5 py-4 text-white shadow-xl">
        <div className="absolute -top-1.5 right-6 h-4 w-4 rotate-45 rounded-sm bg-inherit" />

        <div className="flex items-center justify-between gap-3">
          <span className="min-w-0">
            <span className="block text-sm font-semibold">배경 흐리게</span>
            <span className="mt-0.5 block text-bodySm text-white/50">
              카메라에 비치는 내 배경을 흐려요
            </span>
          </span>
          <ToggleBtn
            ariaLabel="배경 흐리게"
            checked={isBackgroundBlurEnabled}
            onChange={onToggleBackgroundBlur}
          />
        </div>
      </div>
    </div>
  );
}
