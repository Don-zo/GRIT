import { useQueryClient } from "@tanstack/react-query";
import { Pencil, UsersRound } from "lucide-react";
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
      onMouseEnter={prefetchStudyTime}
      onFocus={prefetchStudyTime}
      className="h-fit w-full rounded-2xl bg-gray-dark shadow-xl/20 transition-[transform,box-shadow] duration-200 hover:-translate-y-1 hover:ring-1 hover:ring-green-normal/70 has-[[data-enter]:focus-visible]:ring-2 has-[[data-enter]:focus-visible]:ring-green-normal motion-reduce:transform-none"
    >
      <div className="group/card flex flex-col overflow-hidden relative aspect-square rounded-2xl w-full bg-green-darkest">
        {imageUrl && (
          <img
            src={imageUrl}
            alt={name}
            className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 ease-out group-hover/card:scale-105 motion-reduce:transform-none"
          />
        )}
        {!imageUrl && (
          <div className="absolute inset-0 grid place-items-center bg-gradient-to-br from-green-semidark/70 to-green-darkest pb-12">
            <UsersRound
              aria-hidden
              className="h-12 w-12 text-green-light/25"
              strokeWidth={1.25}
            />
          </div>
        )}

        <button
          type="button"
          data-enter
          onClick={handleGoToRoom}
          disabled={isEntryPending}
          aria-label={`${name} 스터디룸 입장`}
          className="absolute inset-0 cursor-pointer outline-none disabled:cursor-wait"
        />

        <div className="relative z-10 flex flex-col h-full pointer-events-none">
          <div className="flex items-start p-4">
            {isLive && <LiveBadge />}
            <div className="pointer-events-none ml-auto opacity-0 transition-opacity group-hover/card:opacity-100 group-hover/card:pointer-events-auto pointer-coarse:pointer-events-auto pointer-coarse:opacity-100 focus-within:pointer-events-auto focus-within:opacity-100">
              <GroupCodeBadge groupCode={groupCode} />
            </div>
          </div>

          <div className="mt-auto flex items-center justify-between bg-green-semidark px-4 py-3 text-white">
            <div className="flex min-w-0 items-center gap-2">
              <h3 className="truncate text-[15px] font-medium leading-5 tracking-tight">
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
              className="pointer-events-auto flex shrink-0 cursor-pointer text-bodyMd tabular-nums text-white/70 transition-colors hover:text-white hover:underline"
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
