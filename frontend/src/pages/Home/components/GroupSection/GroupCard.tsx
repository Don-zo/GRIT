import { useQueryClient } from "@tanstack/react-query";
import { Pencil } from "lucide-react";
import { useState } from "react";
import LiveBadge from "./LiveBadge";
import GroupCodeBadge from "./GroupCodeBadge";
import GroupSettingsModal from "@/pages/Home/components/Modals/GroupSettingsModal";
import GroupMembersModal from "@/pages/Home/components/Modals/GroupMembersModal";
import type { Group } from "@/apis/domains/group/type";
import { studyTimeApi } from "@/apis/domains/studyTime/api";
import { QUERY_KEYS } from "@/apis/constants/queryKeys";

type GroupCardProps = Group & {
  onRequestEnter: (groupCode: string) => void;
  isEntryPending?: boolean;
};

export default function GroupCard({
  groupCode,
  name,
  imageUrl,
  memberCount,
  isLive,
  liveParticipantCount,
  onRequestEnter,
  isEntryPending = false,
}: GroupCardProps) {
  const queryClient = useQueryClient();
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isMembersOpen, setIsMembersOpen] = useState(false);

  const prefetchStudyTime = () => {
    void queryClient.prefetchQuery({
      queryKey: QUERY_KEYS.studyTime.me,
      queryFn: studyTimeApi.get,
      staleTime: 5000,
    });
  };

  const handleGoToRoom = () => {
    if (isEntryPending) return;
    prefetchStudyTime();
    onRequestEnter(groupCode);
  };

  return (
    <div
      onClick={handleGoToRoom}
      onMouseEnter={prefetchStudyTime}
      onFocus={prefetchStudyTime}
      className="w-full h-fit bg-gray-dark rounded-2xl shadow-xl/20"
    >
      <div className="group/card flex flex-col overflow-hidden relative aspect-square rounded-2xl w-full bg-gray-semidark">
        {imageUrl && (
          <img
            src={imageUrl}
            alt={name}
            className="absolute inset-0 h-full w-full object-cover"
          />
        )}

        <div className="relative z-10 flex flex-col h-full pointer-events-none">
          <div className="flex items-start p-4">
            <LiveBadge isLive={isLive} />
            <div className="pointer-events-none ml-auto opacity-0 transition-opacity group-hover/card:opacity-100 group-hover/card:pointer-events-auto pointer-coarse:pointer-events-auto pointer-coarse:opacity-100 focus-within:pointer-events-auto focus-within:opacity-100">
              <GroupCodeBadge groupCode={groupCode} />
            </div>
          </div>

          <div className="mt-auto flex items-center justify-between bg-green-semidark px-5 py-3 text-white">
            <div className="flex min-w-0 items-center gap-2">
              <h3 className="truncate text-[15px] leading-4 tracking-tight">
                {name}
              </h3>
              <button
                type="button"
                aria-label="그룹 설정 열기"
                onClick={(e) => {
                  e.stopPropagation();
                  setIsSettingsOpen(true);
                }}
                className="pointer-events-none flex h-4 w-4 shrink-0 items-center justify-center opacity-0 transition-opacity group-hover/card:pointer-events-auto group-hover/card:opacity-100 pointer-coarse:pointer-events-auto pointer-coarse:opacity-100 focus:pointer-events-auto focus:opacity-100"
              >
                <Pencil className="h-4 w-4 text-green-light transition-transform hover:scale-110" />
              </button>
            </div>
            <button
              type="button"
              aria-label="그룹 멤버 보기"
              onClick={(e) => {
                e.stopPropagation();
                setIsMembersOpen(true);
              }}
              className="pointer-events-auto flex shrink-0 cursor-pointer text-[15px] font-thin opacity-90 transition-opacity hover:opacity-100 hover:underline"
            >
              {liveParticipantCount}/{memberCount}
            </button>
          </div>
        </div>
      </div>

      <GroupSettingsModal
        open={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        groupCode={groupCode}
        initialName={name}
        initialImage={imageUrl}
      />
      <GroupMembersModal
        open={isMembersOpen}
        onClose={() => setIsMembersOpen(false)}
        groupCode={groupCode}
        groupName={name}
      />
    </div>
  );
}
