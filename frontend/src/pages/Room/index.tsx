import { useState } from "react";
import MiniRoomControls from "./components/MiniRoomControls";
import SmallViewportNotice from "@/components/SmallViewportNotice";
import BottomBar from "@/pages/Room/components/BottomBar/BottomBar";
import TopBar from "@/pages/Room/components/TopBar/TopBar";
import CamLayout from "@/pages/Room/components/Cam/CamLayout";
import TodoCamCard from "@/pages/Room/components/todo/TodoCamCard";
import ReactionFloater from "@/pages/Room/components/ReactionFloater";
import RoomPomodoro from "@/pages/Room/components/RoomPomodoro";
import Modal from "@/components/Modal";
import type { RoomPopup } from "@/types/bottomBar";
import {
  useRoomLiveKit,
  useRoomLiveKitData,
  useRoomParticipants,
  useRoomTitle,
} from "@/pages/Room/hooks";

type RoomPageProps = {
  groupCode: string;
  minimized: boolean;
  onSessionChange: (groupCode: string | null) => void;
};

const RoomPage = ({ groupCode, minimized, onSessionChange }: RoomPageProps) => {
  const [todoOpen, setTodoOpen] = useState(false);
  const [popup, setPopup] = useState<RoomPopup>(null);

  const name = useRoomTitle(groupCode, minimized);

  const { pomodoro, reactions, studyTime, handleDataReceived } =
    useRoomLiveKitData(groupCode);

  const {
    remoteParticipants,
    myStatus,
    changeStatus,
    statusDisabled,
    isConnected,
    isMicrophoneEnabled,
    isCameraEnabled,
    isMediaTogglePending,
    isBackgroundBlurEnabled,
    toggleMicrophone,
    toggleCamera,
    setBackgroundBlurEnabled,
    handleLeaveRoom,
  } = useRoomLiveKit(groupCode, handleDataReceived, minimized, onSessionChange);

  const { groupMembers, participants } = useRoomParticipants(
    groupCode,
    remoteParticipants,
  );

  async function handleStatusChange(code: string, minutes?: number) {
    const saved = await changeStatus(code, minutes);
    if (saved) studyTime.confirmStatus(code);
    return saved;
  }

  return (
    <SmallViewportNotice disabled={minimized}>
      <div
        role={minimized ? "region" : undefined}
        aria-label={minimized ? "캠스터디 미니플레이어" : undefined}
        className={
          minimized
            ? `fixed right-6 z-50 w-80 max-w-[calc(100vw-3rem)] rounded-2xl bg-gray-darkest p-2 shadow-2xl shadow-black/60 ring-1 ring-white/15 ${import.meta.env.DEV ? "bottom-16" : "bottom-6"}`
            : "relative flex flex-col w-full h-screen bg-gray-darkest"
        }
      >
        <Modal isOpen={!minimized && !isConnected} onClose={handleLeaveRoom}>
          <Modal.Overlay />
          <Modal.Content className="flex flex-col items-center justify-center gap-4 py-16">
            <div className="h-8 w-8 animate-spin rounded-full border-4 border-solid border-[var(--color-green-semidark)] border-r-transparent" />
            <div className="text-lg font-bold text-white">
              방에 연결하는 중이에요
            </div>
            <div className="text-sm text-[#6b8a7a]">잠시만 기다려주세요</div>
          </Modal.Content>
        </Modal>

        {!minimized && (
          <TopBar
            isTodoOpen={todoOpen}
            onToggleTodo={() => setTodoOpen((prev) => !prev)}
            displayedStudySeconds={studyTime.displayedSeconds}
            isStudyTimerRunning={studyTime.isRunning}
            isStudyTimerPending={studyTime.isTogglePending}
            onToggleStudyTimer={studyTime.handleToggle}
            weeklyStudyTimeGoalSeconds={
              studyTime.studyTime?.weeklyStudyTimeGoalSeconds
            }
            isBackgroundBlurEnabled={isBackgroundBlurEnabled}
            onToggleBackgroundBlur={setBackgroundBlurEnabled}
          />
        )}

        <div
          className={minimized ? "aspect-video" : "flex flex-1 overflow-hidden"}
        >
          <div
            className={
              minimized
                ? "h-full"
                : `flex items-center justify-center flex-1 min-w-0 transition-all duration-300 ease-out ${
                    todoOpen ? "ml-6 mr-4 lg:ml-20" : "mx-6 lg:mx-20"
                  }`
            }
          >
            <CamLayout
              compact={minimized}
              participants={participants}
              pomodoro={
                !minimized && (
                  <RoomPomodoro
                    pomodoroStatus={pomodoro.displayStatus}
                    isPausing={pomodoro.isPausingPomodoro}
                    isResuming={pomodoro.isResumingPomodoro}
                    isStopping={pomodoro.isStoppingPomodoro}
                    onPause={pomodoro.handlePause}
                    onResume={pomodoro.handleResume}
                    onStop={pomodoro.handleStop}
                    onOpenSettings={() => setPopup("pomodoro")}
                  />
                )
              }
            />
          </div>

          {!minimized && (
            <div
              className={`shrink-0 overflow-hidden transition-[width] duration-300 ease-out ${
                todoOpen ? "w-[408px] lg:w-[480px]" : "w-0"
              }`}
            >
              <div className="h-full w-[408px] py-2 pr-6 lg:w-[480px] lg:py-6 lg:pl-4 lg:pr-20">
                <TodoCamCard
                  variant="panel"
                  groupCode={groupCode}
                  members={groupMembers}
                  getMemberStudyProgress={studyTime.getMemberStudyProgress}
                />
              </div>
            </div>
          )}
        </div>

        {minimized ? (
          <MiniRoomControls
            groupCode={groupCode}
            name={name}
            studySeconds={studyTime.displayedSeconds}
            isStudying={studyTime.isRunning}
            isMicOn={isMicrophoneEnabled}
            isCamOn={isCameraEnabled}
            pending={isMediaTogglePending}
            onToggleMic={toggleMicrophone}
            onToggleCam={toggleCamera}
            onLeaveRoom={handleLeaveRoom}
          />
        ) : (
          <>
            <ReactionFloater reactions={reactions.receivedReactions} />

            <BottomBar
              popup={popup}
              onPopupChange={setPopup}
              myStatus={myStatus}
              onStatusChange={handleStatusChange}
              statusDisabled={statusDisabled}
              reactions={reactions.reactions}
              onSendReaction={reactions.handleSendReaction}
              pomodoroStatus={pomodoro.displayStatus}
              isStartingPomodoro={pomodoro.isStartingPomodoro}
              onPomodoroStart={pomodoro.handleStart}
              onToggleMic={toggleMicrophone}
              onToggleCam={toggleCamera}
              isMicOn={isMicrophoneEnabled}
              isCamOn={isCameraEnabled}
              isMediaTogglePending={isMediaTogglePending}
              onLeaveRoom={handleLeaveRoom}
            />
          </>
        )}
      </div>
    </SmallViewportNotice>
  );
};

export default RoomPage;
