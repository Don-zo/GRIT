import type { ReactNode } from "react";

type ProgressRingProps = {
  value: number;
  size: number;
  thickness: number;
  className?: string;
  trackClassName?: string;
  children?: ReactNode;
};

export default function ProgressRing({
  value,
  size,
  thickness,
  className = "text-green-normal",
  trackClassName = "text-white/10",
  children,
}: ProgressRingProps) {
  const clamped = Math.min(100, Math.max(0, value));
  const center = size / 2;
  const radius = (size - thickness) / 2;
  const circumference = 2 * Math.PI * radius;

  return (
    <div
      className="relative grid shrink-0 place-items-center"
      style={{ width: size, height: size }}
    >
      <svg
        aria-hidden
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        fill="none"
        strokeWidth={thickness}
        className="absolute inset-0 -rotate-90 overflow-visible"
      >
        <circle
          cx={center}
          cy={center}
          r={radius}
          stroke="currentColor"
          className={trackClassName}
        />
        <circle
          cx={center}
          cy={center}
          r={radius}
          stroke="currentColor"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={circumference * (1 - clamped / 100)}
          className={`transition-[stroke-dashoffset,opacity] duration-700 ease-out motion-reduce:transition-none ${className} ${clamped === 0 ? "opacity-0" : ""}`}
        />
      </svg>
      <div className="relative grid place-items-center">{children}</div>
    </div>
  );
}
