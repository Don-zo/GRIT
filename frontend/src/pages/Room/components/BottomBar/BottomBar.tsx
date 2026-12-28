import CloverIcon from "./CloverIcon";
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
  onStatusChange: (message: string, returnMinutes?: number) => Promise<boolean>;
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
  const togglePopup = (next: NonNullable<typeof popup>) => {
    setPopup(popup === next ? null : next);
  };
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
          onClick={() => togglePopup("emoji")}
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
              <CloverIcon />
              <span className="sr-only">상태 설정</span>
            </>
          }
          iconColor="text-green-normal"
          bgColor="bg-gray-dark"
          activeBgColor="bg-green-semidark"
          disabled={statusDisabled}
          onClick={() => togglePopup("status")}
        />
        {statusOpen && (
          <StatusModal
            current={myStatus}
            saving={statusDisabled}
            onClose={closePopup}
            onSelect={async (message, minutes) => {
              if (await onStatusChange(message, minutes)) {
                setPopup((open) => open === "status" ? null : open);
              }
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
          onClick={() => togglePopup("pomodoro")}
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
