import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import LandingWindow from "@/pages/Landing/components/LandingWindow";

type IntroductionCardProps = {
  name: string;
  title: string;
  points: { icon: LucideIcon; text: string }[];
  imageSide?: "left" | "right";
  children: ReactNode;
};

export default function IntroductionCard({
  name,
  title,
  points,
  imageSide = "right",
  children,
}: IntroductionCardProps) {
  return (
    <div className="flex min-h-screen items-center justify-center px-4 pb-10 pt-24 sm:px-8 lg:px-12">
      <LandingWindow className="max-w-[1240px]">
        <div
          className={`grid items-center gap-9 px-1 pb-2 lg:gap-16 lg:px-3 lg:pb-4 ${
            imageSide === "left"
              ? "lg:grid-cols-[minmax(0,13fr)_minmax(0,8fr)]"
              : "lg:grid-cols-[minmax(0,8fr)_minmax(0,14fr)]"
          }`}
        >
          <div className={imageSide === "left" ? "lg:order-2" : undefined}>
            <p className="text-[15px] font-semibold text-green-semidark">{name}</p>
            <h2 className="mt-4 break-keep text-[clamp(1.6rem,2.5vw,2.2rem)] font-semibold leading-[1.45] tracking-[-0.015em] text-gray-darkest">
              {title.split("\n").map((line, index) => (
                <span
                  key={line}
                  className={`block ${index === 0 ? "text-gray-semidark/65" : ""}`}
                >
                  {line}
                </span>
              ))}
            </h2>
            <ul className="mt-7 flex flex-col divide-y divide-green-darkest/[0.08] lg:mt-10">
              {points.map(({ icon: Icon, text }) => (
                <li key={text} className="flex items-start gap-3.5 py-3.5">
                  <Icon
                    size={19}
                    strokeWidth={1.6}
                    aria-hidden
                    className="mt-0.5 shrink-0 text-green-semidark"
                  />
                  <span className="break-keep text-[15px] leading-6 text-gray-semidark">
                    {text}
                  </span>
                </li>
              ))}
            </ul>
          </div>
          {children}
        </div>
      </LandingWindow>
    </div>
  );
}
