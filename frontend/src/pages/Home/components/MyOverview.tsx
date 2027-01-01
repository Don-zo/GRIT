import { useState } from "react";
import MyAchievementCard from "@/pages/Home/components/AchievementCard";
import { ProfileCard } from "@/pages/Home/components/ProfileCard";
import WeeklyStudyGoalCard from "@/pages/Home/components/WeeklyStudyGoalCard";
import ProfileSettingsModal from "@/pages/Home/components/Modals/ProfileSettingsModal";
import StudyGoalModal from "@/pages/Home/components/Modals/StudyGoalModal";
import { useMember } from "@/hooks/useMember";
import { useStudyTime } from "@/hooks/useStudyTime";

interface MyOverviewProps {
  initialSettingsOpen: boolean;
  oauthFirstTimeUser: boolean;
}

export default function MyOverview({
  initialSettingsOpen = false,
  oauthFirstTimeUser = false,
}: MyOverviewProps) {
  const [openModal, setOpenModal] = useState<
    "initial" | "profile" | "goal" | null
  >(initialSettingsOpen && oauthFirstTimeUser ? "initial" : null);

  const { data: member, isLoading, isError, refetch } = useMember();
  const studyTime = useStudyTime();

  return (
    <div className="flex flex-col gap-4 text-white">
      <WeeklyStudyGoalCard
        goal={member?.weeklyStudyTimeGoal}
        isLoading={isLoading}
        studyTime={studyTime.data}
        isError={studyTime.isError}
        onEdit={() => setOpenModal("goal")}
      />
      <div className="flex flex-col-reverse items-stretch gap-4 lg:flex-row">
        <MyAchievementCard />
        <ProfileCard
          member={member}
          isLoading={isLoading}
          onRetry={isError ? refetch : undefined}
          onOpenSettings={() => setOpenModal("profile")}
        />
      </div>
      <ProfileSettingsModal
        open={openModal === "initial" || openModal === "profile"}
        onClose={() => setOpenModal(null)}
        isInitialProfile={openModal === "initial"}
      />
      <StudyGoalModal
        open={openModal === "goal"}
        onClose={() => setOpenModal(null)}
      />
    </div>
  );
}
