interface ToggleBtnProps {
  checked: boolean;
  onChange: (v: boolean) => void;
  ariaLabel?: string;
}

export default function ToggleBtn({
  checked,
  onChange,
  ariaLabel,
}: ToggleBtnProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={ariaLabel}
      onClick={() => onChange(!checked)}
      className={`relative inline-flex h-7 w-[52px] shrink-0 cursor-pointer items-center rounded-full transition-colors duration-300 ${
        checked ? "bg-green-semidark" : "bg-white/25"
      }`}
    >
      <span
        className={`absolute left-1 top-1 h-5 w-5 rounded-full bg-white transition-transform duration-300 ${
          checked ? "translate-x-6" : "translate-x-0"
        }`}
      />
    </button>
  );
}
