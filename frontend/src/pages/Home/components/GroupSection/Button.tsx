import { type ReactNode } from "react";

interface ButtonProps {
  icon: ReactNode;
  label: string;
  onClick?: () => void;
  variant?: "solid" | "ghost";
}

const Button = ({ icon, label, onClick, variant = "solid" }: ButtonProps) => {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex h-10 cursor-pointer items-center justify-center gap-1.5 rounded-full pl-3.5 pr-4.5 text-bodyMd font-medium text-white transition ${
        variant === "solid"
          ? "bg-green-semidark hover:brightness-115"
          : "bg-white/[0.07] hover:bg-white/[0.12]"
      }`}
    >
      {icon}
      <span className="whitespace-nowrap">{label}</span>
    </button>
  );
};

export default Button;
