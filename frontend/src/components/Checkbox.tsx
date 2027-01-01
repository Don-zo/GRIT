interface CustomCheckboxProps {
  checked: boolean;
  onChange: (v: boolean) => void;
  label?: string;
  ariaLabel?: string;
  size?: "md" | "sm";
  disabled?: boolean;
}

export default function CustomCheckbox({
  checked,
  onChange,
  label,
  ariaLabel,
  size = "md",
  disabled = false,
}: CustomCheckboxProps) {
  const isSm = size === "sm";
  const boxClass = isSm
    ? `h-4 w-4 rounded-full border ${checked ? "border-green-semidark bg-green-semidark" : "border-white/35 hover:border-green-normal"}`
    : `h-5 w-5 rounded-full border ${checked ? "border-green-semidark bg-green-semidark" : "border-green-semidark/50"} ${disabled ? "" : "hover:border-green-semidark"}`;
  const svgSize = isSm ? 12 : 15;

  return (
    <button
      type="button"
      onClick={() => onChange(!checked)}
      disabled={disabled}
      aria-label={ariaLabel}
      aria-pressed={checked}
      className="flex min-w-0 flex-1 cursor-pointer select-none items-start gap-2 disabled:cursor-default"
    >
      <div
        className={`
          flex shrink-0 items-center justify-center mt-0.5
          ${boxClass}
          transition-all duration-200 ease-out
        `}
      >
        <svg
          width={svgSize}
          height={svgSize}
          viewBox="0 0 24 24"
          fill="none"
          stroke="#D6FDE5"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          className={`
            transition-opacity duration-200 ease-out
            ${checked ? "opacity-100" : "opacity-0"}
          `}
        >
          <polyline points="6 13 10 17 18 7" />
        </svg>
      </div>

      {/* 라벨 */}
      {label && (
        <span
          className={`
            min-w-0 break-words text-left transition-all duration-200 ease-out text-bodyMd
            ${
              checked
                ? "text-gray-semidark/60 line-through decoration-gray-semidark/40"
                : "text-gray-darkest"
            }
          `}
          style={{
            fontFamily:
              '"Pretendard Variable", Pretendard, -apple-system, system-ui, BlinkMacSystemFont, "Segoe UI", sans-serif',
          }}
        >
          {label}
        </span>
      )}
    </button>
  );
}