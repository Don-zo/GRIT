import type { ReactNode } from "react";

type ModalBodyProps = {
  children: ReactNode;
  className?: string;
};

export function ModalBody({ children, className = "" }: ModalBodyProps) {
  return (
    <div
      className={`min-h-0 overflow-y-auto overscroll-contain px-6 py-6 [mask-image:linear-gradient(to_bottom,transparent,black_16px,black_calc(100%-16px),transparent)] sm:px-7 ${className}`}
    >
      {children}
    </div>
  );
}
