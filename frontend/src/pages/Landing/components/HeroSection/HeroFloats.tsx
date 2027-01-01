import type { CSSProperties, ReactNode } from "react";
import { Check, Flame, Mic, UserRound } from "lucide-react";
import ProgressRing from "@/components/ProgressRing";

type FloatProps = {
  className: string;
  tilt: number;
  delay: number;
  children: ReactNode;
};

const CARD_CLASS =
  "rounded-2xl bg-[#fcfdfc]/90 shadow-[0_18px_40px_-14px_rgba(24,49,41,0.3)] ring-1 ring-black/[0.04] backdrop-blur-md";

function Float({ className, tilt, delay, children }: FloatProps) {
  return (
    <div className={`absolute ${className}`}>
      <div
        className="hero-float"
        style={
          {
            "--hero-tilt": `${tilt}deg`,
            animationDelay: `${delay}s`,
          } as CSSProperties
        }
      >
        {children}
      </div>
    </div>
  );
}

export default function HeroFloats() {
  return (
    <div
      aria-hidden
      className="hero-fade-in-delay-3 pointer-events-none absolute inset-0 hidden select-none xl:block"
    >
      <Float className="left-2 top-[17%]" tilt={-5} delay={0}>
        <div className="relative grid h-28 w-44 place-items-center rounded-2xl bg-green-dark bg-[radial-gradient(110%_90%_at_50%_0%,rgba(74,134,104,0.5),transparent_75%)] shadow-[0_18px_40px_-14px_rgba(24,49,41,0.55)]">
          <span className="grid h-12 w-12 place-items-center rounded-full bg-green-semidark text-green-light">
            <UserRound size={24} strokeWidth={1.75} />
          </span>
          <span className="absolute bottom-2.5 left-2.5 flex items-center gap-1 rounded-full bg-gray-darkest/60 px-2 py-0.5 text-[11px] text-white">
            <Mic size={11} strokeWidth={1.75} />
            수빈
          </span>
        </div>
      </Float>

      <Float className="right-6 top-[13%]" tilt={5} delay={-2.5}>
        <div className="rounded-full bg-gray-darkest p-3 shadow-[0_18px_40px_-14px_rgba(24,49,41,0.55)]">
          <ProgressRing
            value={58}
            size={104}
            thickness={6}
            className="text-tomato"
          >
            <span className="text-[10px] text-white/50">집중 1/3</span>
            <span className="text-xl font-semibold leading-tight tracking-tight text-white tabular-nums">
              24:58
            </span>
          </ProgressRing>
        </div>
      </Float>

      <Float className="bottom-[16%] left-10" tilt={4} delay={-4}>
        <div
          className={`${CARD_CLASS} flex flex-col gap-2.5 px-4 py-3.5 text-[13px]`}
        >
          <span className="flex items-center gap-2 text-gray-semidark/60 line-through">
            <span className="grid h-4 w-4 place-items-center rounded-full bg-green-semidark text-green-light">
              <Check size={10} strokeWidth={3} />
            </span>
            단어 50개 외우기
          </span>
          <span className="flex items-center gap-2 text-gray-darkest">
            <span className="h-4 w-4 rounded-full border border-green-semidark/50" />
            운영체제 3장 정리
          </span>
        </div>
      </Float>

      <Float className="bottom-[19%] right-2" tilt={-4} delay={-1.2}>
        <div
          className={`${CARD_CLASS} flex items-center gap-2.5 py-2.5 pl-2.5 pr-4`}
        >
          <span className="grid h-9 w-9 place-items-center rounded-full bg-green-normal/20 text-green-semidark">
            <Flame size={18} strokeWidth={1.75} />
          </span>
          <span className="text-left text-[13px] leading-tight text-gray-darkest">
            열공 중
            <span className="mt-0.5 block text-[11px] text-gray-semidark/70">
              하늘
            </span>
          </span>
        </div>
      </Float>
    </div>
  );
}
