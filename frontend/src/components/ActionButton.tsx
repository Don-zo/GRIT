import type { ButtonHTMLAttributes } from "react";
import { Loader2 } from "lucide-react";

type ActionButtonProps = {
  tone?: "primary" | "secondary" | "danger";
  isPending?: boolean;
} & ButtonHTMLAttributes<HTMLButtonElement>;

const toneClasses = {
  primary: "bg-green-semidark enabled:hover:brightness-115",
  secondary: "bg-white/[0.07] enabled:hover:bg-white/[0.12]",
  danger: "bg-tomato enabled:hover:brightness-115",
};

export default function ActionButton({
  tone = "primary",
  isPending = false,
  disabled,
  className = "flex-1",
  children,
  ...props
}: ActionButtonProps) {
  return (
    <button
      type="button"
      disabled={disabled || isPending}
      aria-busy={isPending}
      className={`flex h-12 cursor-pointer items-center justify-center gap-2 rounded-xl px-4 text-[15px] font-semibold text-white outline-none transition focus-visible:ring-2 focus-visible:ring-green-normal active:scale-[0.985] disabled:cursor-not-allowed disabled:opacity-45 disabled:active:scale-100 ${toneClasses[tone]} ${className}`}
      {...props}
    >
      {isPending ? (
        <>
          <Loader2 aria-hidden size={19} className="animate-spin" />
          <span className="sr-only">처리 중</span>
        </>
      ) : (
        children
      )}
    </button>
  );
}
