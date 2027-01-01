import { useRef, type MouseEvent, type ReactNode } from "react";

type LandingWindowProps = {
  children: ReactNode;
  className?: string;
  slim?: boolean;
};

export default function LandingWindow({
  children,
  className = "",
  slim = false,
}: LandingWindowProps) {
  const windowRef = useRef<HTMLDivElement>(null);

  const handleMouseMove = (event: MouseEvent<HTMLDivElement>) => {
    if (!windowRef.current) return;
    const bounds = windowRef.current.getBoundingClientRect();
    const x = (event.clientX - bounds.left) / bounds.width - 0.5;
    const y = (event.clientY - bounds.top) / bounds.height - 0.5;
    windowRef.current.style.transform = `perspective(1400px) rotateX(${-y * 7}deg) rotateY(${x * 7}deg) scale3d(1.01, 1.01, 1.01)`;
  };

  const handleMouseLeave = () => {
    if (!windowRef.current) return;
    windowRef.current.style.transform =
      "perspective(1400px) rotateX(0deg) rotateY(0deg) scale3d(1, 1, 1)";
  };

  return (
    <div
      ref={windowRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className={`relative w-full rounded-3xl shadow-[0_24px_60px_-20px_rgba(24,49,41,0.28)] ring-1 ring-black/[0.04] transition-transform duration-200 ease-out ${slim ? "bg-[#fcfdfc]/70 px-2.5 pb-2.5 pt-12 backdrop-blur-xl" : "bg-[#f6f7f6] px-4 pb-4 pt-12 sm:px-8 sm:pb-8 sm:pt-16"} ${className}`}
      style={{ transformStyle: "preserve-3d" }}
    >
      <div
        aria-hidden
        className="absolute left-5 top-5 flex items-center gap-2"
      >
        <span className="h-3 w-3 rounded-full bg-[#f87171]" />
        <span className="h-3 w-3 rounded-full bg-[#facc15]" />
        <span className="h-3 w-3 rounded-full bg-[#4ade80]" />
      </div>
      <div aria-hidden className="absolute right-5 top-5 flex flex-col gap-1">
        <span className="h-1 w-1 rounded-full bg-[#9ca3af]" />
        <span className="h-1 w-1 rounded-full bg-[#9ca3af]" />
        <span className="h-1 w-1 rounded-full bg-[#9ca3af]" />
      </div>
      {children}
    </div>
  );
}
