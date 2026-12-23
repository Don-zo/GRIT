import CustomBtn from "@/pages/Room/components/CustomBtn";
import { useRef, useState } from "react";
import { Mic, MicOff, Video, VideoOff, Smile, X } from "lucide-react";
import StatusModal from "./StatusModal";
import type { Reaction } from "@/apis/domains/livekit/type";
import { useOutsideClick } from "@/hooks/useOutsideClick";
import EmojiModal from "./EmojiModal";
import PomodoroModal from "./PomodoroModal";
import type {
  PomodoroStatus,
  StartPomodoroRequest,
} from "@/apis/domains/pomodoro/type";

type BottomBarProps = {
  myStatus: string;
  statusDisabled: boolean;
  onStatusChange: (message: string) => void;
  reactions?: Reaction[];
  onSendReaction?: (reaction: Reaction) => void;
  onPomodoroStart?: (body: StartPomodoroRequest) => void;
  onPomodoroPause?: () => void;
  onPomodoroResume?: () => void;
  onPomodoroStop?: () => void;
  pomodoroStatus?: PomodoroStatus;
  isStartingPomodoro?: boolean;
  isPausingPomodoro?: boolean;
  isResumingPomodoro?: boolean;
  isStoppingPomodoro?: boolean;
  onToggleMic?: () => void;
  onToggleCam?: () => void;
  onLeaveRoom?: () => void;
  isMicOn?: boolean;
  isCamOn?: boolean;
  isMediaTogglePending?: boolean;
};

export default function BottomBar({
  myStatus,
  statusDisabled,
  onStatusChange,
  reactions = [],
  onSendReaction,
  onPomodoroStart,
  onPomodoroPause,
  onPomodoroResume,
  onPomodoroStop,
  pomodoroStatus,
  isStartingPomodoro = false,
  isPausingPomodoro = false,
  isResumingPomodoro = false,
  isStoppingPomodoro = false,
  onToggleMic,
  onToggleCam,
  onLeaveRoom,
  isMicOn = false,
  isCamOn = false,
  isMediaTogglePending = false,
}: BottomBarProps) {
  const [popup, setPopup] = useState<"emoji" | "status" | "pomodoro" | null>(null);
  const emojiOpen = popup === "emoji";
  const pomodoroOpen = popup === "pomodoro";
  const statusOpen = popup === "status";
  const closePopup = () => setPopup(null);

  const emojiWrapperRef = useRef<HTMLDivElement>(null);
  const pomodoroWrapperRef = useRef<HTMLDivElement>(null);

  const statusWrapperRef = useRef<HTMLDivElement>(null);
  useOutsideClick(emojiWrapperRef, closePopup, emojiOpen);
  useOutsideClick(pomodoroWrapperRef, closePopup, pomodoroOpen);
  useOutsideClick(statusWrapperRef, closePopup, statusOpen);

  const handleMicToggle = () => {
    if (isMediaTogglePending) return;
    void onToggleMic?.();
  };

  const handleCamToggle = () => {
    if (isMediaTogglePending) return;
    void onToggleCam?.();
  };

  const handleLeaveRoom = () => {
    if (onLeaveRoom) {
      onLeaveRoom();
    } else {
      console.log("바이 나 나감");
    }
  };

  return (
    <div className="relative flex items-center justify-center w-full gap-4 h-25">
      {/* 마이크 on/off */}
      <CustomBtn
        isToggle
        isActive={isMicOn}
        icon={<MicOff />}
        activeIcon={<Mic />}
        bgColor="bg-tomato"
        activeBgColor="bg-green-semidark"
        onClick={handleMicToggle}
      />

      {/* 카메라 on/off */}
      <CustomBtn
        isToggle
        isActive={isCamOn}
        icon={<VideoOff />}
        activeIcon={<Video />}
        bgColor="bg-tomato"
        activeBgColor="bg-green-semidark"
        onClick={handleCamToggle}
      />

      {/* 이모티콘 */}
      <div className="contents" ref={emojiWrapperRef}>
        <CustomBtn
          isToggle
          isActive={emojiOpen}
          icon={<Smile />}
          bgColor="bg-gray-dark"
          activeBgColor="bg-green-semidark"
          onClick={() => setPopup(emojiOpen ? null : "emoji")}
        />

        {/* 이모지 모달 */}
        <EmojiModal
          open={emojiOpen}
          reactions={reactions}
          onSelect={(reaction) => {
            onSendReaction?.(reaction);
          }}
          onClose={closePopup}
        />
      </div>

      {/* 상태 설정 */}
      <div className="relative" ref={statusWrapperRef} onKeyDown={(event) => {
        if (event.key === "Escape") closePopup();
      }}>
        <CustomBtn
          isToggle
          isActive={statusOpen}
          icon={
            <>
              <svg aria-hidden="true" width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
                <path d="M12 9 C11.3 1.5 7 -1 3 3 S1.5 11.3 9 12
                         C1.5 12.7 -1 17 3 21 S11.3 22.5 12 15
                         C12.7 22.5 17 25 21 21 S22.5 12.7 15 12
                         C22.5 11.3 25 7 21 3 S12.7 1.5 12 9Z" />
              </svg>
              <span className="sr-only">상태 설정</span>
            </>
          }
          iconColor="text-green-semidark"
          activeIconColor="text-white"
          bgColor="bg-gray-dark"
          activeBgColor="bg-green-semidark"
          disabled={statusDisabled}
          onClick={() => setPopup(statusOpen ? null : "status")}
        />
        {statusOpen && (
          <StatusModal
            current={myStatus}
            onSelect={(message) => {
              onStatusChange(message);
              closePopup();
            }}
          />
        )}
      </div>

      {/* 뽀모도로 */}
      <div className="relative" ref={pomodoroWrapperRef}>
        <CustomBtn
          isToggle
          isActive={pomodoroOpen}
          icon={<img src="/icons/ic_pomodoro.svg" className="w-6 h-[26px]" />}
          activeBgColor="bg-green-semidark"
          onClick={() => setPopup(pomodoroOpen ? null : "pomodoro")}
          className="py-[18px]"
        />

        {/* 뽀모도로 모달 */}
        <PomodoroModal
          open={pomodoroOpen}
          onClose={closePopup}
          status={pomodoroStatus}
          isStarting={isStartingPomodoro}
          isPausing={isPausingPomodoro}
          isResuming={isResumingPomodoro}
          isStopping={isStoppingPomodoro}
          onPause={() => {
            onPomodoroPause?.();
          }}
          onResume={() => {
            onPomodoroResume?.();
          }}
          onStop={() => {
            onPomodoroStop?.();
          }}
          onStart={(body) => {
            onPomodoroStart?.(body);
            closePopup();
          }}
        />
      </div>

      {/* 나가기 */}
      <CustomBtn icon={<X />} bgColor="bg-tomato" onClick={handleLeaveRoom} />
    </div>
  );
}
