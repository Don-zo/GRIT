import StatusLabel from "../StatusLabel";
import React from "react";
import { NameBadge } from "./NameBadge";
import Avatar from "../../../../components/Avatar";
import { getLayoutPreset } from "./layoutPresets";

interface Participant {
  statusMessage?: string;
  id: string;
  name: string;
  isMuted?: boolean;
  isSpeaking?: boolean;
  onToggleMute?: () => void;
  video?: React.ReactNode; // 실제 비디오 스트림 컴포넌트
  audio?: React.ReactNode;
  profileImageUrl?: string | null;
}

type CamLayoutProps = {
  participants: Participant[];
  pomodoro?: React.ReactNode;
};

export default function CamLayout({ participants, pomodoro }: CamLayoutProps) {
  const count = participants.length;
  const layout = getLayoutPreset(count);

  const gridClass = (() => {
    switch (count) {
      case 1:
        return "grid-cols-1";
      case 2:
        return "grid-cols-2 grid-rows-1 py-10";
      case 3:
        return "grid-cols-8 grid-rows-2";
      case 4:
        return "grid-cols-2 grid-rows-2";
      case 5:
        return "grid-cols-6 grid-rows-2";
      case 6:
        return "grid-cols-6 grid-rows-3";
      // case 7:
      //   return "grid-cols-5 grid-rows-6";
      // case 8:
      //   return "grid-cols-9 grid-rows-3";
      default:
        return "grid-cols-3";
    }
  })();

  const pomodoroPositionClass = (() => {
    switch (count) {
      case 1:
        return "-bottom-5 -right-5";
      case 2:
        return "top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2";
      case 3:
        return "top-6/11 left-1/2 -translate-x-1/2 -translate-y-1/2";
      case 4:
        return "top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2";
      case 5:
        return "top-3/4 left-1/2 -translate-x-1/2 -translate-y-1/2";
      case 6:
        return "top-2/3 left-2/3 -translate-x-1/2 -translate-y-1/2";
      // case 7:
      //   return "top-1/2 left-113 -translate-y-1/2";
      // case 8:
      //   return "top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2";
      default:
        return "top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2";
    }
  })();

  const pomodoroSize = (() => {
    switch (count) {
      case 2:
        return "clamp(120px, 30cqw, 200px)";
      case 3:
      case 4:
        return "clamp(120px, min(30cqw, 45cqh), 200px)";
      case 5:
        return "clamp(120px, min(20cqw, 45cqh), 200px)";
      case 6:
        return "clamp(120px, min(20cqw, 30cqh), 200px)";
      default:
        return "200px";
    }
  })();

  return (
    <div className="relative w-full h-full bg-gray-darkest py-2 [container-type:size]">
      <div
        className={`grid ${gridClass} gap-4 w-full h-full`}
        style={{ "--pomodoro-size": pomodoroSize } as React.CSSProperties}
      >
        {layout.map((box, index) => {
          const participant = participants[index];

          if (!participant) {
            return null;
          }

          return (
            <div
              key={participant.id}
              className={`relative rounded-3xl bg-green-dark overflow-hidden ring-2 transition-colors ${
                participant.isSpeaking ? "ring-white" : "ring-transparent"
              } ${box.className}`}
              style={
                "transform" in box && box.transform
                  ? { transform: box.transform }
                  : undefined
              }
            >
              <div className="flex items-center justify-center w-full h-full">
                {participant.video ?? (
                  <Avatar
                    src={participant.profileImageUrl}
                    size={
                      "avatarSize" in box && typeof box.avatarSize === "number"
                        ? box.avatarSize
                        : undefined
                    }
                  />
                )}
              </div>
              {participant.audio}
              {participant.statusMessage && (
                <StatusLabel
                  message={participant.statusMessage}
                  offsetX={
                    "statusOffsetX" in box ? box.statusOffsetX : undefined
                  }
                />
              )}

              <div
                className={`absolute left-4 bottom-4 max-w-[calc(100%-2rem)] flex ${"nameBadgeLeftSpacing" in box && box.nameBadgeLeftSpacing ? box.nameBadgeLeftSpacing : ""}`}
              >
                <NameBadge
                  name={participant.name}
                  isMuted={participant.isMuted ?? false}
                  onToggleMute={participant.onToggleMute}
                />
              </div>
            </div>
          );
        })}

        {pomodoro && (
          <div className={`absolute z-50 ${pomodoroPositionClass}`}>
            {pomodoro}
          </div>
        )}
      </div>
    </div>
  );
}
