import type { ReactNode } from "react";

type CustomBtnProps = {
  icon: ReactNode;
  label: string;
  onClick?: () => void;
  disabled?: boolean;
  bgColor?: string;
  className?: string;
  isToggle?: boolean;
  isActive?: boolean;
  activeIcon?: ReactNode;
  activeBgColor?: string;
  iconColor?: string;
  hideTooltip?: boolean;
  isPopupTrigger?: boolean;
};

export default function CustomBtn({
  icon,
  label,
  onClick,
  disabled = false,
  bgColor = "bg-gray-dark",
  className = "",
  isToggle = false,
  isActive = false,
  activeIcon,
  activeBgColor,
  iconColor = "text-white",
  hideTooltip = false,
  isPopupTrigger = false,
}: CustomBtnProps) {
  const active = isToggle && isActive;

  return (
    <div className="group/btn relative">
      <button
        type="button"
        onClick={onClick}
        disabled={disabled}
        aria-label={label}
        aria-expanded={isPopupTrigger ? isActive : undefined}
        className={`flex cursor-pointer items-center justify-center rounded-[20px] p-[19px] outline-none transition-all hover:brightness-115 focus-visible:ring-2 focus-visible:ring-white/70 active:scale-[0.96] disabled:cursor-not-allowed disabled:opacity-50 ${
          active && activeBgColor ? activeBgColor : bgColor
        } ${className}`}
      >
        <span className={`flex scale-120 items-center ${iconColor}`}>
          {active && activeIcon ? activeIcon : icon}
        </span>
      </button>
      {!hideTooltip && (
        <span
          aria-hidden
          className="pointer-events-none absolute bottom-full left-1/2 z-60 mb-2 -translate-x-1/2 whitespace-nowrap rounded-lg bg-gray-dark px-2.5 py-1.5 text-bodySm font-medium text-white opacity-0 shadow-lg transition-opacity duration-150 group-hover/btn:opacity-100 group-has-focus-visible/btn:opacity-100"
        >
          {label}
        </span>
      )}
    </div>
  );
}
