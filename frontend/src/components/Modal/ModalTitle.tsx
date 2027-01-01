import type { ReactNode } from "react";
import { useModalContext } from "./index";

type ModalTitleProps = {
  children: ReactNode;
  description?: ReactNode;
};

export function ModalTitle({ children, description }: ModalTitleProps) {
  const { titleId } = useModalContext();

  return (
    <>
      <h2
        id={titleId}
        className="break-keep text-[22px] font-semibold leading-tight tracking-tight"
      >
        {children}
      </h2>
      {description && (
        <p className="mt-2 break-keep text-bodyMd leading-relaxed opacity-60">
          {description}
        </p>
      )}
    </>
  );
}
