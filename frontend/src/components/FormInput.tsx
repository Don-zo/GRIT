import { useId, type InputHTMLAttributes, type ReactNode, type Ref } from "react";

type FormInputProps = {
  label: string;
  hint?: ReactNode;
  hintTone?: "default" | "success" | "error";
  showCount?: boolean;
  trailing?: ReactNode;
  className?: string;
  ref?: Ref<HTMLInputElement>;
} & InputHTMLAttributes<HTMLInputElement>;

const hintClasses = {
  default: "text-white/45",
  success: "text-green-normal",
  error: "text-[#f0a09b]",
};

export function FormInput({
  label,
  hint,
  hintTone = "default",
  showCount = false,
  trailing,
  className = "",
  ...props
}: FormInputProps) {
  const id = useId();
  const hintId = `${id}-hint`;

  return (
    <div className="min-w-0">
      <div className="mb-2 flex items-center justify-between text-[13px]">
        <label htmlFor={id} className="font-medium text-white/70">
          {label}
        </label>
        {showCount && props.maxLength && (
          <span className="tabular-nums text-white/30">
            {String(props.value ?? "").length}/{props.maxLength}
          </span>
        )}
      </div>
      <div
        className={`flex h-12 items-center rounded-xl bg-white/[0.06] ring-1 ring-inset transition focus-within:bg-white/[0.09] ${
          hintTone === "error"
            ? "ring-[#f0a09b]/60"
            : "ring-white/[0.05] focus-within:ring-green-normal/60"
        }`}
      >
        <input
          id={id}
          aria-describedby={hint ? hintId : undefined}
          aria-invalid={hintTone === "error" || undefined}
          className={`h-full min-w-0 flex-1 bg-transparent px-4 text-base text-white outline-none [color-scheme:dark] placeholder:text-white/30 disabled:opacity-50 sm:text-[15px] ${className}`}
          {...props}
        />
        {trailing}
      </div>
      {hint && (
        <p
          id={hintId}
          role={hintTone === "default" ? undefined : "status"}
          className={`mt-2 break-keep text-[13px] leading-snug ${hintClasses[hintTone]}`}
        >
          {hint}
        </p>
      )}
    </div>
  );
}
