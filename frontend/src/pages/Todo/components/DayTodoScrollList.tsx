import { ChevronDown } from "lucide-react";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";

const SCROLL_EDGE = 6;

function useScrollMoreBelow(ref: React.RefObject<HTMLUListElement | null>) {
  const [showMore, setShowMore] = useState(false);

  const update = useCallback(() => {
    const el = ref.current;
    if (!el) {
      setShowMore(false);
      return;
    }
    const overflow = el.scrollHeight - el.clientHeight;
    const hasMore = overflow > SCROLL_EDGE;
    const atBottom =
      el.scrollTop + el.clientHeight >= el.scrollHeight - SCROLL_EDGE;
    setShowMore(hasMore && !atBottom);
  }, [ref]);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    update();
    el.addEventListener("scroll", update, { passive: true });
    const ro = new ResizeObserver(update);
    ro.observe(el);
    const mo = new MutationObserver(update);
    mo.observe(el, { childList: true, subtree: true });

    return () => {
      el.removeEventListener("scroll", update);
      ro.disconnect();
      mo.disconnect();
    };
  }, [update]);

  return showMore;
}

type DayTodoScrollListProps = {
  children: ReactNode;
  footer?: ReactNode;
};

export default function DayTodoScrollList({
  children,
  footer,
}: DayTodoScrollListProps) {
  const listRef = useRef<HTMLUListElement>(null);
  const showMore = useScrollMoreBelow(listRef);

  const scrollDown = () => {
    const el = listRef.current;
    if (!el) return;
    el.scrollBy({ top: el.clientHeight * 0.72, behavior: "smooth" });
  };

  return (
    <div className="relative flex min-h-0 flex-1 flex-col">
      <div className="relative flex min-h-0 flex-col">
        <ul
          ref={listRef}
          className={`relative z-[1] flex min-h-0 list-none flex-col gap-1 overflow-y-auto overscroll-contain px-2 py-1.5 [scrollbar-width:none] ${
            showMore
              ? "[mask-image:linear-gradient(to_top,transparent_12px,black_72px)]"
              : ""
          }`}
        >
          {children}
        </ul>

        <div
          className={`absolute inset-x-0 bottom-0 z-[2] flex justify-center transition-opacity duration-300 ease-out ${
            showMore ? "opacity-100" : "pointer-events-none opacity-0"
          }`}
          aria-hidden={!showMore}
        >
          <button
            type="button"
            tabIndex={showMore ? 0 : -1}
            onClick={scrollDown}
            className="group/scroll-more relative flex w-full flex-col items-center pb-2 pt-8"
            aria-label="아래로 스크롤하여 더 보기"
          >
            <ChevronDown
              className="relative text-white/40 transition-colors group-hover/scroll-more:text-white/65"
              size={18}
              strokeWidth={2.25}
              aria-hidden
            />
          </button>
        </div>
      </div>

      {footer ? (
        <div className="relative z-[1] shrink-0 px-2 pb-2">{footer}</div>
      ) : null}
    </div>
  );
}
