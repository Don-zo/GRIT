import { useEffect, useState } from "react";
import type { ReactNode } from "react";
import { MonitorSmartphone } from "lucide-react";
import { Link } from "react-router-dom";
import { PATHS } from "@/routes/path";

const MIN_TABLET_WIDTH = 768;

interface SmallViewportNoticeProps {
  children: ReactNode;
  disabled?: boolean;
}

export default function SmallViewportNotice({ children, disabled }: SmallViewportNoticeProps) {
  const [isSmallViewport, setIsSmallViewport] = useState(false);

  useEffect(() => {
    const mediaQuery = window.matchMedia(`(max-width: ${MIN_TABLET_WIDTH - 1}px)`);

    const updateViewportState = () => {
      setIsSmallViewport(mediaQuery.matches);
    };

    updateViewportState();
    mediaQuery.addEventListener("change", updateViewportState);

    return () => mediaQuery.removeEventListener("change", updateViewportState);
  }, []);

  if (disabled || !isSmallViewport) return <>{children}</>;

  return (
    <div className="flex min-h-screen w-full items-center justify-center bg-gray-darkest px-6 text-center">
      <div className="flex max-w-xs flex-col items-center">
        <MonitorSmartphone
          aria-hidden
          size={44}
          strokeWidth={1.25}
          className="text-green-normal"
        />
        <h1 className="mt-6 break-keep text-[22px] font-semibold leading-snug text-white">
          조금 더 넓은 화면이 필요해요
        </h1>
        <p className="mt-3 break-keep text-[15px] leading-relaxed text-white/55">
          캠스터디 방은 태블릿이나 PC에서 이용할 수 있어요. 창을 넓히면 바로
          이어져요.
        </p>
        <Link
          to={PATHS.HOME}
          className="mt-8 inline-flex h-12 items-center rounded-xl bg-white/[0.07] px-6 text-[15px] font-semibold text-white transition hover:bg-white/[0.12]"
        >
          홈으로 가기
        </Link>
      </div>
    </div>
  );
}
