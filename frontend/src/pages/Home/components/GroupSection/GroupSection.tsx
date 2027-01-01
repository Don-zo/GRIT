import { useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { Plus, ChevronLeft, ChevronRight, UsersRound } from "lucide-react";
import Button from "./Button";
import GroupCard from "./GroupCard";
import { groupApi } from "@/apis/domains/group/api";
import CreateGroupModal from "@/pages/Home/components/Modals/CreateGroupModal";
import JoinGroupModal from "@/pages/Home/components/Modals/JoinGroupModal";
import OtherRoomConfirmModal from "@/pages/Home/components/Modals/OtherRoomConfirmModal";
import {
  useRoomEntryFlow,
  type RoomEntryLocationState,
} from "@/pages/Home/hooks/useRoomEntryFlow";
import { QUERY_KEYS } from "@/apis/constants/queryKeys";

const GROUPS_PER_PAGE = 8;

function getPageItems(current: number, total: number): (number | "...")[] {
  if (total <= 7) {
    return Array.from({ length: total }, (_, i) => i + 1);
  }

  const pages = new Set<number>([1, total, current - 1, current, current + 1]);
  const sorted = [...pages]
    .filter((p) => p >= 1 && p <= total)
    .sort((a, b) => a - b);

  const items: (number | "...")[] = [];
  let prev = 0;
  for (const p of sorted) {
    if (p - prev === 2) items.push(prev + 1);
    else if (p - prev > 2) items.push("...");
    items.push(p);
    prev = p;
  }
  return items;
}

export default function GroupSection() {
  const [isCreateGroupModalOpen, setIsCreateGroupModalOpen] = useState(false);
  const [isJoinGroupModalOpen, setIsJoinGroupModalOpen] = useState(false);
  const [page, setPage] = useState(1);
  const location = useLocation();
  const navigate = useNavigate();

  const locationState = location.state as RoomEntryLocationState | null;
  const initialModalGroupCodeRef = useRef(
    locationState?.openOtherRoomModalFor ?? null,
  );

  useEffect(() => {
    if (!locationState?.openOtherRoomModalFor) return;
    navigate(location.pathname, { replace: true, state: null });
  }, [location.pathname, locationState?.openOtherRoomModalFor, navigate]);

  const {
    isOtherRoomModalOpen,
    isRoomEntryPending,
    requestEnterRoom,
    confirmLeaveAndEnter,
    cancelLeaveAndEnter,
  } = useRoomEntryFlow({
    initialModalGroupCode: initialModalGroupCodeRef.current,
  });

  const {
    data: groups = [],
    isLoading,
    isError,
  } = useQuery({
    queryKey: QUERY_KEYS.groups.my,
    queryFn: groupApi.getMyGroupList,
  });

  const totalPages = Math.max(1, Math.ceil(groups.length / GROUPS_PER_PAGE));
  if (page > totalPages) {
    setPage(totalPages);
  }
  const currentPage = Math.min(page, totalPages);
  const pagedGroups = groups.slice(
    (currentPage - 1) * GROUPS_PER_PAGE,
    currentPage * GROUPS_PER_PAGE,
  );

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-h3 font-semibold text-white">내 그룹</h2>
        <div className="flex gap-2">
          <Button
            icon={<Plus size={17} strokeWidth={2} />}
            label="그룹 생성하기"
            onClick={() => setIsCreateGroupModalOpen(true)}
          />
          <Button
            variant="ghost"
            icon={
              <img
                src="/icons/group_join.svg"
                alt=""
                className="h-4.5 w-4.5"
              />
            }
            label="그룹 참여하기"
            onClick={() => setIsJoinGroupModalOpen(true)}
          />
        </div>
      </div>

      <section className="w-auto h-auto bg-home-card surface-lit rounded-2xl p-5 md:p-8">
        {!isLoading && !isError && groups.length === 0 && (
          <div className="flex flex-col items-center gap-2 py-10 text-center text-white">
            <UsersRound
              className="mb-1 h-9 w-9 text-green-normal"
              strokeWidth={1.5}
            />
            <p className="text-h4 font-semibold">아직 참여한 그룹이 없어요</p>
            <p className="break-keep text-bodyMd text-gray-normal">
              그룹을 만들어 친구를 초대하거나, 받은 초대 코드로 참여해 보세요.
            </p>
          </div>
        )}
        <div className="grid grid-cols-2 gap-5 md:gap-8 md:grid-cols-3 lg:grid-cols-4 [@media(min-width:768px)_and_(max-width:1023px)]:justify-items-center [@media(min-width:768px)_and_(max-width:1023px)]:[&>*]:w-full [@media(min-width:768px)_and_(max-width:1023px)]:[&>*]:max-w-[clamp(180px,24vw,240px)]">
          {isLoading && (
            <div className="text-gray-300">그룹 불러오는 중...</div>
          )}
          {isError && (
            <div className="text-red-400">그룹 조회에 실패했습니다.</div>
          )}

          {!isLoading &&
            !isError &&
            pagedGroups.map((group) => (
              <GroupCard
                key={group.groupCode}
                groupCode={group.groupCode}
                name={group.name}
                memberCount={group.memberCount}
                imageUrl={group.imageUrl}
                isLive={group.isLive}
                liveParticipantCount={group.liveParticipantCount}
                onRequestEnter={(code) => {
                  void requestEnterRoom(code);
                }}
                isEntryPending={isRoomEntryPending}
              />
            ))}
        </div>
        {totalPages > 1 && (
          <div className="mt-6 flex items-center justify-center gap-6">
            <button
              onClick={() => setPage(currentPage - 1)}
              disabled={currentPage === 1}
              aria-label="이전 페이지"
              className="cursor-pointer text-white/60 transition-opacity hover:opacity-70 disabled:pointer-events-none disabled:opacity-30"
            >
              <ChevronLeft size={18} strokeWidth={2} />
            </button>

            <div className="flex items-center gap-2.5">
              {getPageItems(currentPage, totalPages).map((item, idx) =>
                item === "..." ? (
                  <span
                    key={`ellipsis-${idx}`}
                    className="text-lg text-gray-300 select-none"
                  >
                    &hellip;
                  </span>
                ) : (
                  <button
                    key={item}
                    onClick={() => setPage(item)}
                    aria-current={item === currentPage ? "page" : undefined}
                    className={`min-w-4 cursor-pointer text-[15px] tabular-nums transition-colors ${
                      item === currentPage
                        ? "font-semibold text-green-normal"
                        : "text-white/40 hover:text-white/80"
                    }`}
                  >
                    {item}
                  </button>
                ),
              )}
            </div>

            <button
              onClick={() => setPage(currentPage + 1)}
              disabled={currentPage === totalPages}
              aria-label="다음 페이지"
              className="cursor-pointer text-white/60 transition-opacity hover:opacity-70 disabled:pointer-events-none disabled:opacity-30"
            >
              <ChevronRight size={18} strokeWidth={2} />
            </button>
          </div>
        )}
      </section>

      <CreateGroupModal
        open={isCreateGroupModalOpen}
        onClose={() => setIsCreateGroupModalOpen(false)}
      />
      <JoinGroupModal
        open={isJoinGroupModalOpen}
        onClose={() => setIsJoinGroupModalOpen(false)}
      />
      <OtherRoomConfirmModal
        open={isOtherRoomModalOpen}
        onConfirm={() => {
          void confirmLeaveAndEnter();
        }}
        onCancel={cancelLeaveAndEnter}
        isPending={isRoomEntryPending}
      />
    </div>
  );
}
