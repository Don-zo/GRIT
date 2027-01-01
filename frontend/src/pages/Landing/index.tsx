import { useEffect, useRef } from "react";
import HeroSection from "@/pages/Landing/components/HeroSection/HeroSection";
import IntroductionSection from "@/pages/Landing/components/IntroductionSection/IntroductionSection";
import { Header } from "@/components/Header";

const SCROLL_LOCK_MS = 700;

const LandingPage = () => {
  const isAnimatingRef = useRef(false);

  useEffect(() => {
    const handleWheel = (event: WheelEvent) => {
      if (event.deltaY === 0 || isAnimatingRef.current) return;

      // 모달이 열려 있으면 섹션 스냅을 하지 않는다 (모달 내부 스크롤 허용 + 배경 이동 방지)
      if (document.querySelector('[aria-modal="true"]')) return;

      const sections = Array.from(
        document.querySelectorAll<HTMLElement>("[data-landing-section]"),
      );
      if (sections.length === 0) return;

      const fitsViewport = sections.every(
        (section) => section.offsetHeight <= window.innerHeight + 1,
      );
      if (!fitsViewport) return;

      const maxScroll =
        document.documentElement.scrollHeight - window.innerHeight;
      const offsets = sections.map((section) =>
        Math.min(section.offsetTop, maxScroll),
      );
      const currentScroll = window.scrollY;

      // 히어로 섹션(첫 스냅 지점 이전)에서는 자유 스크롤만 허용한다.
      if (currentScroll < offsets[0] - 1) return;

      const currentIndex = offsets.reduce(
        (closestIndex, offset, index) => (offset <= currentScroll + 1 ? index : closestIndex),
        0,
      );

      const direction = event.deltaY > 0 ? 1 : -1;
      const nextIndex = currentIndex + direction;

      if (nextIndex < 0) return;

      event.preventDefault();
      if (nextIndex > offsets.length - 1 || Math.abs(offsets[nextIndex] - currentScroll) < 2) return;

      isAnimatingRef.current = true;
      window.scrollTo({ top: offsets[nextIndex], behavior: "smooth" });
      window.setTimeout(() => {
        isAnimatingRef.current = false;
      }, SCROLL_LOCK_MS);
    };

    window.addEventListener("wheel", handleWheel, { passive: false });
    return () => window.removeEventListener("wheel", handleWheel);
  }, []);

  return (
    <>
      <Header variant="light" alwaysVisible />
      <div className="landing-page-background">
        <HeroSection />
        <IntroductionSection />
      </div>
    </>
  );
};
export default LandingPage;
