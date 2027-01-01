import {
  useRef,
  type Dispatch,
  type KeyboardEvent,
  type SetStateAction,
} from "react";
import { Mic, MicOff, PhoneOff, Smile, Video, VideoOff } from "lucide-react";
import CloverIcon from "./CloverIcon";
import CustomBtn from "@/pages/Room/components/CustomBtn";
import StatusModal from "./StatusModal";
import EmojiModal from "./EmojiModal";
import PomodoroModal from "./PomodoroModal";
import type { Reaction } from "@/apis/domains/livekit/type";
import type { StartPomodoroRequest } from "@/apis/domains/pomodoro/type";
import type { RoomPopup } from "@/types/bottomBar";
import type { PomodoroDisplay } from "@/utils/timerPreview";
import { useOutsideClick } from "@/hooks/useOutsideClick";

type BottomBarProps = {
  popup: RoomPopup;
  onPopupChange: Dispatch<SetStateAction<RoomPopup>>;
  myStatus: string;
  statusDisabled: boolean;
  onStatusChange: (message: string, returnMinutes?: number) => Promise<boolean>;
  reactions?: Reaction[];
  onSendReaction?: (reaction: Reaction) => void;
  onPomodoroStart: (body: StartPomodoroRequest) => void;
  pomodoroStatus?: PomodoroDisplay;
  isStartingPomodoro?: boolean;
  onToggleMic: () => void;
  onToggleCam: () => void;
  onLeaveRoom: () => void;
  isMicOn?: boolean;
  isCamOn?: boolean;
  isMediaTogglePending?: boolean;
};

export default function BottomBar({
  popup,
  onPopupChange,
  myStatus,
  statusDisabled,
  onStatusChange,
  reactions = [],
  onSendReaction,
  onPomodoroStart,
  pomodoroStatus,
  isStartingPomodoro = false,
  onToggleMic,
  onToggleCam,
  onLeaveRoom,
  isMicOn = false,
  isCamOn = false,
  isMediaTogglePending = false,
}: BottomBarProps) {
  const emojiOpen = popup === "emoji";
  const pomodoroOpen = popup === "pomodoro";
  const statusOpen = popup === "status";
  const closePopup = () => onPopupChange(null);

  const emojiWrapperRef = useRef<HTMLDivElement>(null);
  const pomodoroWrapperRef = useRef<HTMLDivElement>(null);
  const statusWrapperRef = useRef<HTMLDivElement>(null);

  const togglePopup = (next: NonNullable<RoomPopup>) => {
    onPopupChange(popup === next ? null : next);
  };
  const handleEscape = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === "Escape") closePopup();
  };

  useOutsideClick(emojiWrapperRef, closePopup, emojiOpen);
  useOutsideClick(pomodoroWrapperRef, closePopup, pomodoroOpen);
  useOutsideClick(statusWrapperRef, closePopup, statusOpen);

  return (
    <div className="relative flex h-25 w-full shrink-0 items-center justify-center gap-4">
      <CustomBtn
        label={isMicOn ? "마이크 끄기" : "마이크 켜기"}
        isToggle
        isActive={isMicOn}
        icon={<MicOff />}
        iconColor={isMicOn ? "text-white" : "text-[#f0a09b]"}
        activeIcon={<Mic />}
        bgColor="bg-tomato/25"
        activeBgColor="bg-green-semidark"
        disabled={isMediaTogglePending}
        onClick={onToggleMic}
      />

      <CustomBtn
        label={isCamOn ? "카메라 끄기" : "카메라 켜기"}
        isToggle
        isActive={isCamOn}
        icon={<VideoOff />}
        iconColor={isCamOn ? "text-white" : "text-[#f0a09b]"}
        activeIcon={<Video />}
        bgColor="bg-tomato/25"
        activeBgColor="bg-green-semidark"
        disabled={isMediaTogglePending}
        onClick={onToggleCam}
      />

      <div className="relative" ref={emojiWrapperRef} onKeyDown={handleEscape}>
        <CustomBtn
          label="이모지 보내기"
          isToggle
          isActive={emojiOpen}
          isPopupTrigger
          hideTooltip={emojiOpen}
          icon={<Smile />}
          activeBgColor="bg-green-semidark"
          onClick={() => togglePopup("emoji")}
        />
        <EmojiModal
          open={emojiOpen}
          reactions={reactions}
          onSelect={onSendReaction}
        />
      </div>

      <div className="relative" ref={statusWrapperRef} onKeyDown={handleEscape}>
        <CustomBtn
          label="내 상태 설정"
          isToggle
          isActive={statusOpen}
          isPopupTrigger
          hideTooltip={statusOpen}
          icon={<CloverIcon />}
          iconColor="text-green-normal"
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
                onPopupChange((open) => (open === "status" ? null : open));
              }
            }}
          />
        )}
      </div>

      <div
        className="relative"
        ref={pomodoroWrapperRef}
        onKeyDown={handleEscape}
      >
        <CustomBtn
          label="뽀모도로 설정"
          isToggle
          isActive={pomodoroOpen}
          isPopupTrigger
          hideTooltip={pomodoroOpen}
          icon={
            <img src="/icons/ic_pomodoro.svg" alt="" className="h-[26px] w-6" />
          }
          activeBgColor="bg-green-semidark"
          onClick={() => togglePopup("pomodoro")}
          className="py-[18px]"
        />
        {pomodoroOpen && (
          <PomodoroModal
            onClose={closePopup}
            status={pomodoroStatus?.status}
            isStarting={isStartingPomodoro}
            initialStudyMinutes={pomodoroStatus?.focusMinutes ?? undefined}
            initialRepeat={pomodoroStatus?.totalRounds ?? undefined}
            onStart={(body) => {
              onPomodoroStart(body);
              closePopup();
            }}
          />
        )}
      </div>

      <div className="ml-4">
        <CustomBtn
          label="방 나가기"
          icon={<PhoneOff />}
          bgColor="bg-tomato"
          onClick={onLeaveRoom}
        />
      </div>
    </div>
  );
}
