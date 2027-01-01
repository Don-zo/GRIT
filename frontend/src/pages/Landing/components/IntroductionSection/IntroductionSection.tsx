import {
  Bell,
  CalendarDays,
  MonitorPlay,
  MousePointer2,
  SmilePlus,
  SlidersHorizontal,
  Timer,
  Users,
  Video,
} from "lucide-react";
import groupStudyImage from "@/assets/landing/group_study.png";
import pomodoroSettingImage from "@/assets/landing/pomodoro_setting.png";
import pomodoroTimerImage from "@/assets/landing/pomodoro_timer.png";
import todoImage from "@/assets/landing/todo.png";
import Footer from "@/components/Footer/Footer";
import IntroductionCard from "@/pages/Landing/components/IntroductionSection/IntroductionCard";

export default function IntroductionSection() {
  return (
    <>
      <section id="features" data-landing-section>
        <IntroductionCard
          name="캠스터디"
          title={"함께 켜고, 함께 버티는\n실시간 집중 공간"}
          points={[
            { icon: Video, text: "한 방에 최대 6명까지 얼굴을 보며 공부해요." },
            {
              icon: SmilePlus,
              text: "이모지와 상태로 조용히 마음을 전해요.",
            },
            {
              icon: MonitorPlay,
              text: "다른 화면을 봐도 미니플레이어로 방이 이어져요.",
            },
          ]}
        >
          <img
            src={groupStudyImage}
            alt="여섯 명이 함께 공부하는 GRIT 스터디룸 화면"
            className="block aspect-[2720/1700] w-full rounded-2xl object-cover shadow-lg"
          />
        </IntroductionCard>
      </section>

      <section data-landing-section>
        <IntroductionCard
          name="뽀모도로"
          title={"집중과 휴식을 반복하며\n그릿을 쌓는 시간 관리"}
          imageSide="left"
          points={[
            {
              icon: SlidersHorizontal,
              text: "집중 시간과 반복 횟수를 원하는 대로 정해요.",
            },
            { icon: Timer, text: "방에 있는 모두가 같은 타이머로 움직여요." },
            { icon: Bell, text: "집중 시간이 끝나면 쉬어 갈 때를 알려줘요." },
          ]}
        >
          <div className="flex items-center rounded-2xl bg-green-dark px-[7%] py-[6%] shadow-lg">
            <img
              src={pomodoroSettingImage}
              alt="집중 시간과 반복 횟수를 정하는 뽀모도로 설정 화면"
              className="relative z-10 block aspect-[800/714] w-[60%] rounded-[4%] shadow-xl"
            />
            <div className="-ml-[7%] aspect-square w-[47%] overflow-hidden rounded-full shadow-xl">
              <img
                src={pomodoroTimerImage}
                alt="집중 시간이 흐르고 있는 뽀모도로 타이머"
                className="block size-full scale-102"
              />
            </div>
          </div>
        </IntroductionCard>
      </section>

      <section data-landing-section>
        <IntroductionCard
          name="투두리스트 관리"
          title={"오늘 해야 할 일을 정리하고\n끝까지 완주"}
          points={[
            {
              icon: CalendarDays,
              text: "일주일의 할 일을 한 화면에서 봐요.",
            },
            {
              icon: MousePointer2,
              text: "태그로 나누고, 끌어서 다른 날로 옮겨요.",
            },
            {
              icon: Users,
              text: "스터디룸에서 서로의 할 일을 확인해요.",
            },
          ]}
        >
          <img
            src={todoImage}
            alt="일주일의 할 일이 날짜별로 정리된 투두 화면"
            className="block aspect-[2432/1280] w-full rounded-2xl object-cover shadow-lg"
          />
        </IntroductionCard>
      </section>

      <div data-landing-section>
        <Footer variant="light" />
      </div>
    </>
  );
}
