import { useState } from "react";
import { useLocation } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { AnimatePresence } from "motion/react";
import { QUERY_KEYS } from "@/apis/constants/queryKeys";
import { friendApi } from "@/apis/domains/friend/api";
import { Header } from "@/components/Header";
import SmallViewportNotice from "@/components/SmallViewportNotice";
import GroupSection from "@/pages/Home/components/GroupSection/GroupSection";
import MyAchievementCard from "@/pages/Home/components/AchievementCard";
import MyProfileCard from "@/pages/Home/components/ProfileCard";
import FriendInfoSection from "@/pages/Home/components/FriendInfoSection";
import LeftSidebar from "@/pages/Home/components/LeftSidebar";
import FriendManageModal from "@/pages/Home/components/Modals/FriendManageModal";
import Footer from "@/components/Footer/Footer";

type HomeLocationState = {
  openProfileSetupModal: boolean;
  firstTimeUser: boolean;
};

const HomePage = () => {
  const [isFriendManageOpen, setIsFriendManageOpen] = useState(false);
  const [selectedFriendId, setSelectedFriendId] = useState<number>();
  const { data: friends = [], isError: isFriendsError } = useQuery({
    queryKey: QUERY_KEYS.friend.all,
    queryFn: friendApi.getList,
    refetchInterval: 30_000,
    refetchOnWindowFocus: "always",
  });
  const selectedFriend = friends.find(
    (friend) => friend.id === selectedFriendId,
  );
  if (selectedFriendId !== undefined && !selectedFriend) {
    setSelectedFriendId(undefined);
  }
  const location = useLocation();
  const state = location.state as HomeLocationState;
  const shouldOpenProfileSetup = state?.openProfileSetupModal === true;
  const oauthFirstTimeUser = state?.firstTimeUser === true;

  return (
    <SmallViewportNotice>
      <div className="flex h-screen w-full flex-col overflow-hidden bg-gray-darkest pt-[65px]">
        <Header variant="dark" alwaysVisible />
        <div className="flex min-h-0 flex-1 overflow-hidden">
          <aside className="w-17 shrink-0 bg-[#2E323A] py-5">
            <div className="h-full overflow-y-auto">
              <LeftSidebar
                friends={friends}
                isFriendsError={isFriendsError}
                selectedFriendId={selectedFriendId}
                onSelectFriend={(id) =>
                  setSelectedFriendId((current) =>
                    current === id ? undefined : id,
                  )
                }
                onOpenFriendManage={() => setIsFriendManageOpen(true)}
              />
            </div>
          </aside>
          <div
            data-scroll-container
            className="flex min-h-0 flex-1 flex-col overflow-y-auto overscroll-contain"
          >
            <div className="mx-auto w-full max-w-[1180px] px-16 pb-16">
              <div className="mt-18 flex flex-col-reverse items-stretch justify-center gap-4 text-white lg:flex-row">
                <MyAchievementCard />
                <MyProfileCard
                  initialSettingsOpen={shouldOpenProfileSetup}
                  oauthFirstTimeUser={oauthFirstTimeUser}
                />
              </div>
              <AnimatePresence>
                {selectedFriend && (
                  <FriendInfoSection friend={selectedFriend} />
                )}
              </AnimatePresence>
              <div className="my-8">
                <GroupSection />
              </div>
            </div>
            <div className="mt-auto">
              <Footer variant="dark" />
            </div>
          </div>
        </div>
        <FriendManageModal
          open={isFriendManageOpen}
          onClose={() => setIsFriendManageOpen(false)}
        />
      </div>
    </SmallViewportNotice>
  );
};

export default HomePage;
