import { useRef } from "react";
import { useQuery } from "@tanstack/react-query";
import { motion, useReducedMotion } from "motion/react";
import { QUERY_KEYS } from "@/apis/constants/queryKeys";
import { friendApi } from "@/apis/domains/friend/api";
import type { FriendDetail } from "@/apis/domains/friend/type";
import { AchievementCard } from "./AchievementCard";
import { ProfileCard } from "./ProfileCard";
import WeeklyStudyGoalCard from "./WeeklyStudyGoalCard";

export default function FriendInfoSection({ friend }: { friend: FriendDetail }) {
  const sectionRef = useRef<HTMLElement>(null);
  const reduceMotion = useReducedMotion();
  const { data, isLoading, isError } = useQuery({
    queryKey: QUERY_KEYS.friend.progress(friend.id),
    queryFn: ({ signal }) => friendApi.getProgress(friend.id, signal),
    retry: false,
    gcTime: 0,
    refetchInterval: 30_000,
  });

  return (
    <motion.section
      ref={sectionRef}
      id="friend-info"
      aria-label={`${friend.nickname}님의 친구 정보`}
      variants={{
        closed: { height: 0, opacity: 0 },
        open: { height: "auto", opacity: 1 },
      }}
      initial="closed"
      animate="open"
      exit="closed"
      onAnimationComplete={(state) => {
        if (state === "open") {
          sectionRef.current?.scrollIntoView({
            block: "nearest",
            behavior: reduceMotion ? "instant" : "smooth",
          });
        }
      }}
      transition={{ duration: reduceMotion ? 0 : 0.28, ease: "easeInOut" }}
      className="scroll-mb-4 overflow-hidden text-white [--color-home-card:var(--color-green-semidark)] [--color-home-accent:#2E3039] [--color-home-track:var(--color-home-accent)]"
    >
      <div className="flex flex-col-reverse items-stretch gap-4 pt-8 lg:flex-row">
        <AchievementCard
          title={`${friend.nickname}의 오늘의 달성도`}
          data={data?.achievement}
          isLoading={isLoading}
          isError={isError}
        />
        <div className="flex w-full flex-col gap-3 self-stretch lg:w-1/2">
          <ProfileCard member={friend} />
          <WeeklyStudyGoalCard
            title={`${friend.nickname}의 이번 주 목표 공부시간`}
            goal={friend.weeklyStudyTimeGoal}
            studyTime={data?.studyTime}
            isError={isError}
          />
        </div>
      </div>
    </motion.section>
  );
}
