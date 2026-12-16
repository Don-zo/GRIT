import { useEffect, useRef, useState, type PointerEvent } from "react";
import { Track } from "livekit-client";
import type { LocalParticipant } from "livekit-client";
import { getHorizontalOverflow, panPosition } from "./videoPan";

type VideoTileProps = {
  participant?: LocalParticipant;
  videoTrack?: Track | null;
  audioTrack?: Track | null;
};

export default function VideoTile({
  participant,
  videoTrack,
  audioTrack,
}: VideoTileProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const audioRef = useRef<HTMLAudioElement>(null);
  const lastX = useRef(0);
  const [positionX, setPositionX] = useState(50);
  const shouldRenderVideo = Boolean(videoTrack || participant);

  function handlePointerDown(event: PointerEvent<HTMLVideoElement>) {
    const video = event.currentTarget;
    if (event.pointerType !== "mouse" || event.button !== 0) return;
    if (!getHorizontalOverflow(video)) return;

    video.setPointerCapture(event.pointerId);
    lastX.current = event.clientX;
  }

  function handlePointerMove(event: PointerEvent<HTMLVideoElement>) {
    const video = event.currentTarget;
    if (event.pointerType !== "mouse" || !(event.buttons & 1)) return;
    if (!video.hasPointerCapture(event.pointerId)) return;

    const deltaX = event.clientX - lastX.current;
    lastX.current = event.clientX;
    const overflow = getHorizontalOverflow(video);
    setPositionX((current) => panPosition(current, deltaX, overflow));
  }

  useEffect(() => {
    const track = participant
      ? participant.getTrackPublication(Track.Source.Camera)?.track
      : videoTrack;

    const element = videoRef.current;

    if (track && element) {
      track.attach(element);
    }

    return () => {
      if (track && element) {
        track.detach(element);
      }
    };
  }, [participant, videoTrack]);

  useEffect(() => {
    const track = participant
      ? participant.getTrackPublication(Track.Source.Microphone)?.track
      : audioTrack;

    const element = audioRef.current;

    if (track && element) {
      track.attach(element);
    }

    return () => {
      if (track && element) {
        track.detach(element);
      }
    };
  }, [participant, audioTrack]);

  return (
    <>
      {shouldRenderVideo && (
        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted
          draggable={false}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          style={{ objectPosition: `${positionX}% 50%` }}
          className="w-full h-full object-cover -scale-x-100 select-none cursor-grab active:cursor-grabbing"
        />
      )}
      <audio ref={audioRef} autoPlay className="hidden" />
    </>
  );
}
