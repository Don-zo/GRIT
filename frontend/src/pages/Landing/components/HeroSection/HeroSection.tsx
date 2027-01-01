import { ArrowRight } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { PATHS } from "@/routes/path";
import { getAccessToken } from "@/utils/tokenStorage";
import heroGroupImage from "@/assets/landing/hero_group.png";
import LandingWindow from "@/pages/Landing/components/LandingWindow";
import HeroFloats from "@/pages/Landing/components/HeroSection/HeroFloats";
import SplitText from "@/pages/Landing/components/HeroSection/SplitText";

export default function HeroSection() {
  const navigate = useNavigate();

  const handleStartClick = () => {
    navigate(getAccessToken() ? PATHS.HOME : PATHS.SIGNUP);
  };

  return (
    <main className="relative min-h-screen overflow-x-clip text-[#1c1e27]">
      <div className="pointer-events-none absolute left-1/2 top-32 h-[520px] w-[min(900px,90vw)] -translate-x-1/2 rounded-full bg-[#82c397]/25 blur-3xl" />

      <div className="relative flex flex-col w-full min-h-screen px-6 pb-16 mx-auto max-w-7xl pt-[65px] sm:px-10 lg:px-16">
        <div className="relative">
          <HeroFloats />
          <div className="relative mx-auto flex min-h-[calc(100svh-65px-130px)] max-w-4xl flex-col items-center justify-center py-10 text-center">
            {/* <div className="hero-fade-in mb-7 inline-flex items-center gap-2 rounded-full border border-[#aebbb3] px-4 py-2 font-mono text-[11px] font-medium tracking-[0.14em] text-[#3e7358] uppercase">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-[#3e7358]" />
              지금 2,400개 스터디룸이 열려 있어요
            </div> */}
            <h1 className="font-bold leading-[1.22] tracking-[-0.02em] text-[#1c1e27] text-[clamp(2.1rem,6.4vw,5.4rem)]">
              <SplitText text="공간을 넘어 이어지는" delay={0.1} className="font-semibold" />
              <br />
              <SplitText text="우리만의 " delay={0.5} className="font-semibold" />
              <SplitText text="GRIT." delay={0.68} className="text-[#3e7358]" />
            </h1>
            <p className="hero-fade-in-delay-2 mt-7 max-w-xl text-balance break-keep text-[15px] leading-[1.9] text-[#555] sm:text-[18px]">
              화상으로 연결된 스터디룸, 투두리스트와 타이머, 취향 플레이리스트까지.{" "}
              <br className="hidden sm:block" />
              흩어진 우리를 다시 책상 앞으로 모아드립니다.
            </p>
            <div className="flex flex-wrap justify-center gap-3 mt-10 hero-fade-in-delay-3">
              <button
                type="button"
                onClick={handleStartClick}
                className="group inline-flex items-center gap-2 rounded-[9px] bg-[#3e7358] cursor-pointer px-7 py-4 text-base font-bold text-white shadow-[0_14px_30px_rgba(62,115,88,0.2)] transition hover:-translate-y-0.5 hover:bg-[#284f43]"
              >
                시작하기
                <ArrowRight size={16} className="transition-transform group-hover:translate-x-0.5" />
              </button>
            </div>
          </div>
        </div>

        <div className="relative w-full max-w-5xl mx-auto hero-window-enter">
          <div className="absolute -inset-x-8 -top-20 -z-10 h-64 rounded-full bg-[#82c397]/20 blur-3xl" />
          <LandingWindow slim>
            <img
              src={heroGroupImage}
              alt="GRIT 스터디룸"
              className="block aspect-[3024/1720] w-full rounded-2xl object-cover shadow-lg"
            />
          </LandingWindow>
        </div>
      </div>
    </main>
  );
}
