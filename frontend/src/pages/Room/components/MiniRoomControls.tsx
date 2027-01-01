import {
  Maximize2,
  Mic,
  MicOff,
  PhoneOff,
  Video,
  VideoOff,
} from "lucide-react";
import { generatePath, useNavigate } from "react-router-dom";
import { PATHS } from "@/routes/path";
import { formatStudySecondsAsClock } from "@/utils/studyTime";

type MiniRoomControlsProps = {
  groupCode: string;
  name?: string;
  studySeconds: number;
  isStudying: boolean;
  isMicOn: boolean;
  isCamOn: boolean;
  pending: boolean;
  onToggleMic: () => void;
  onToggleCam: () => void;
  onLeaveRoom: () => void;
};

export default function MiniRoomControls({
  groupCode,
  name,
  studySeconds,
  isStudying,
  isMicOn,
  isCamOn,
  pending,
  onToggleMic,
  onToggleCam,
  onLeaveRoom,
}: MiniRoomControlsProps) {
  const navigate = useNavigate();
  const micLabel = isMicOn ? "마이크 끄기" : "마이크 켜기";
  const camLabel = isCamOn ? "카메라 끄기" : "카메라 켜기";
  const buttonStyle =
    "grid size-9 shrink-0 cursor-pointer place-items-center rounded-full transition hover:brightness-125 disabled:opacity-50";

  return (
    <div className="flex items-center gap-2 px-1 pt-2 text-white">
      <button
        type="button"
        onClick={() => navigate(generatePath(PATHS.ROOM, { groupCode }))}
        aria-label="캠스터디 방으로 돌아가기"
        title="캠스터디 방으로 돌아가기"
        className="group flex min-w-0 flex-1 cursor-pointer items-center gap-2 text-left"
      >
        <span className="absolute inset-x-2 top-2 aspect-video rounded-lg group-hover:bg-black/10">
          <Maximize2
            size={28}
            className="absolute right-2 top-2 rounded-md bg-black/60 p-1.5"
          />
        </span>
        <span className="min-w-0">
          <span className="block truncate text-sm font-semibold">
            {name || "캠스터디"}
          </span>
          <span
            className={`block text-xs tabular-nums ${isStudying ? "text-green-normal" : "text-gray-normal"}`}
          >
            {formatStudySecondsAsClock(studySeconds)}
          </span>
        </span>
      </button>
      <button
        type="button"
        aria-label={micLabel}
        title={micLabel}
        disabled={pending}
        onClick={onToggleMic}
        className={`${buttonStyle} ${isMicOn ? "bg-green-semidark" : "bg-tomato/25 text-[#f0a09b]"}`}
      >
        {isMicOn ? <Mic size={18} /> : <MicOff size={18} />}
      </button>
      <button
        type="button"
        aria-label={camLabel}
        title={camLabel}
        disabled={pending}
        onClick={onToggleCam}
        className={`${buttonStyle} ${isCamOn ? "bg-green-semidark" : "bg-tomato/25 text-[#f0a09b]"}`}
      >
        {isCamOn ? <Video size={18} /> : <VideoOff size={18} />}
      </button>
      <button
        type="button"
        aria-label="캠스터디 방 나가기"
        title="캠스터디 방 나가기"
        onClick={onLeaveRoom}
        className={`${buttonStyle} bg-tomato`}
      >
        <PhoneOff size={17} />
      </button>
    </div>
  );
}
