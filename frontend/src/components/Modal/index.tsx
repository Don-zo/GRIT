import {
  createContext,
  useContext,
  useEffect,
  useId,
  useRef,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "motion/react";
import { ModalOverlay } from "./ModalOverlay";
import { ModalHeader } from "./ModalHeader";
import { ModalBody } from "./ModalBody";
import { ModalContent } from "./ModalContent";
import { ModalFooter } from "./ModalFooter";
import { ModalCloseButton } from "./ModalCloseButton";
import { ModalTitle } from "./ModalTitle";

type ModalContextType = {
  isOpen: boolean;
  onClose: () => void;
  titleId: string;
};

const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]):not([tabindex="-1"]), input:not([disabled]):not([type="file"]), textarea:not([disabled]), [tabindex="0"]';

const openModalIds: string[] = [];

const ModalContext = createContext<ModalContextType | null>(null);

export const useModalContext = () => {
  const context = useContext(ModalContext);

  if (!context) {
    throw new Error("모달 내부에서만 사용할 수 있습니다.");
  }
  return context;
};

type ModalProps = {
  isOpen: boolean;
  onClose: () => void;
  children: ReactNode;
};

function Modal({ isOpen, onClose, children }: ModalProps) {
  const titleId = useId();
  const dialogRef = useRef<HTMLDivElement>(null);
  const onCloseRef = useRef(onClose);

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    if (!isOpen) return;

    // html에 overflow-x: hidden이 걸려 있어 html이 스크롤 컨테이너가 되므로 함께 잠금
    // Home처럼 페이지 내부 div가 스크롤 컨테이너인 경우 data-scroll-container로 표시해 함께 잠금
    const targets: HTMLElement[] = [
      document.documentElement,
      document.body,
      ...document.querySelectorAll<HTMLElement>("[data-scroll-container]"),
    ];
    const originalOverflows = targets.map((el) => el.style.overflow);
    targets.forEach((el) => {
      el.style.overflow = "hidden";
    });
    return () => {
      targets.forEach((el, i) => {
        el.style.overflow = originalOverflows[i];
      });
    };
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;

    const previousFocus = document.activeElement;
    openModalIds.push(titleId);
    if (!dialogRef.current?.contains(previousFocus)) {
      dialogRef.current?.focus({ preventScroll: true });
    }

    const handleEscape = (event: globalThis.KeyboardEvent) => {
      if (event.key !== "Escape" || event.isComposing) return;
      if (openModalIds.at(-1) !== titleId) return;
      onCloseRef.current();
    };
    document.addEventListener("keydown", handleEscape);

    return () => {
      document.removeEventListener("keydown", handleEscape);
      openModalIds.splice(openModalIds.indexOf(titleId), 1);
      if (previousFocus instanceof HTMLElement) {
        previousFocus.focus({ preventScroll: true });
      }
    };
  }, [isOpen, titleId]);

  const handleTabKey = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key !== "Tab" || !dialogRef.current) return;

    const focusable = [
      ...dialogRef.current.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR),
    ].filter((el) => el.offsetParent !== null);
    const first = focusable[0];
    const last = focusable.at(-1);
    if (!first || !last) return;

    const active = document.activeElement;
    if (event.shiftKey && (active === first || active === dialogRef.current)) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && active === last) {
      event.preventDefault();
      first.focus();
    }
  };

  return createPortal(
    <AnimatePresence>
      {isOpen && (
        <ModalContext.Provider
          key={titleId}
          value={{ isOpen, onClose, titleId }}
        >
          <motion.div
            ref={dialogRef}
            tabIndex={-1}
            initial="closed"
            animate="open"
            exit="closed"
            className="fixed inset-0 z-[var(--z-modal)] flex items-center justify-center p-4 outline-none sm:p-6"
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            onClick={(e) => e.stopPropagation()}
            onKeyDown={handleTabKey}
          >
            {children}
          </motion.div>
        </ModalContext.Provider>
      )}
    </AnimatePresence>,
    document.body,
  );
}

Modal.Overlay = ModalOverlay;
Modal.Content = ModalContent;
Modal.Header = ModalHeader;
Modal.Body = ModalBody;
Modal.Footer = ModalFooter;
Modal.CloseButton = ModalCloseButton;
Modal.Title = ModalTitle;

export default Modal;
