import { useState, useEffect, useCallback, useRef } from "react";
import {
  Room,
  RoomEvent,
  Track,
  RemoteTrack,
  RemoteParticipant,
  LocalParticipant,
  LocalVideoTrack,
  RemoteTrackPublication,
  TrackPublication,
  Participant,
} from "livekit-client";
import type { UseLiveKitProps, ParticipantData } from "@/types/livekit";
import { readStatus, resolveRemoteStatus, STATUS_KEY } from "@/utils/roomStatus";
import { BackgroundProcessor } from "@livekit/track-processors";

const getParticipantImageUrl = (metadata?: string): string | null => {
  if (!metadata) return null;

  try {
    const parsed = JSON.parse(metadata) as {
      imageUrl?: unknown;
      profileImageUrl?: unknown;
      avatarUrl?: unknown;
      picture?: unknown;
    };
    const imageUrl =
      parsed.imageUrl ??
      parsed.profileImageUrl ??
      parsed.avatarUrl ??
      parsed.picture;

    return typeof imageUrl === "string" && imageUrl.trim() ? imageUrl : null;
  } catch {
    return null;
  }
};

export const useLiveKit = ({
  serverUrl,
  token,
  onDataReceived,
}: UseLiveKitProps) => {
  const [room, setRoom] = useState<Room | null>(null);
  const [participants, setParticipants] = useState<
    Map<string, ParticipantData>
  >(new Map());
  const [localParticipant, setLocalParticipant] =
    useState<LocalParticipant | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  const [error, setError] = useState<Error | null>(null);
  const [isMicrophoneEnabled, setIsMicrophoneEnabled] = useState(false);
  const [isCameraEnabled, setIsCameraEnabled] = useState(false);
  const [isMediaTogglePending, setIsMediaTogglePending] = useState(false);
  const [isBackgroundBlurEnabled, setIsBackgroundBlurEnabled] =
    useState(false);

  const roomRef = useRef<Room | null>(null);
  const pendingRoomRef = useRef<Room | null>(null);
  const onDataReceivedRef = useRef(onDataReceived);
  const isMediaTogglePendingRef = useRef(false);
  const isBackgroundBlurEnabledRef = useRef(false);

  useEffect(() => {
    onDataReceivedRef.current = onDataReceived;
  }, [onDataReceived]);

  const syncLocalMediaState = useCallback(
    (participant?: LocalParticipant | null) => {
      if (!participant) {
        setIsMicrophoneEnabled(false);
        setIsCameraEnabled(false);
        return;
      }

      setIsMicrophoneEnabled(participant.isMicrophoneEnabled);
      setIsCameraEnabled(participant.isCameraEnabled);
    },
    [],
  );

  const setMediaTogglePending = useCallback((pending: boolean) => {
    isMediaTogglePendingRef.current = pending;
    setIsMediaTogglePending(pending);
  }, []);

  const syncCameraBlur = useCallback(
    async (participant: LocalParticipant) => {
      const cameraTrack = participant.getTrackPublication(Track.Source.Camera)
        ?.track as LocalVideoTrack | undefined;
      if (!cameraTrack) return;

      try {
        if (participant.isCameraEnabled && isBackgroundBlurEnabledRef.current) {
          await cameraTrack.setProcessor(
            BackgroundProcessor({ mode: "background-blur", blurRadius: 10 }),
          );
        } else {
          await cameraTrack.stopProcessor(false);
        }
      } catch (err) {
        console.error("카메라 영상 처리 적용 실패:", err);
      }
    },
    [],
  );

  // 배경 흐리게 on/off
  const setBackgroundBlurEnabled = useCallback(
    async (enabled: boolean) => {
      isBackgroundBlurEnabledRef.current = enabled;
      setIsBackgroundBlurEnabled(enabled);

      const participant = roomRef.current?.localParticipant;
      if (participant?.isCameraEnabled) {
        await syncCameraBlur(participant);
      }
    },
    [syncCameraBlur],
  );

  // 참가자 데이터 업데이트
  const updateParticipant = useCallback(
    (participant: RemoteParticipant | LocalParticipant) => {
      const videoPublication = participant.getTrackPublication(
        Track.Source.Camera,
      );
      const audioPublication = participant.getTrackPublication(
        Track.Source.Microphone,
      );

      const message = readStatus(participant.attributes);
      const observedAt = Date.now();
      setParticipants((prev) => {
        const next = new Map(prev);
        const previous = prev.get(participant.identity);
        const participantData: ParticipantData = {
          statusMessage: participant.isLocal
            ? message
            : resolveRemoteStatus(message, previous?.statusMessage ?? "", observedAt),
          identity: participant.identity,
          name: participant.name || participant.identity,
          imageUrl: getParticipantImageUrl(participant.metadata),
          videoTrack: videoPublication?.track,
          audioTrack: audioPublication?.track,
          isMuted: audioPublication?.isMuted ?? true,
          isVideoEnabled: !(videoPublication?.isMuted ?? true),
          isSpeaking: previous?.isSpeaking ?? false,
        };
        next.set(participant.identity, participantData);
        return next;
      });
    },
    [],
  );

  // 발화 중인 참가자 실시간 반영 (LiveKit ActiveSpeakersChanged)
  const updateActiveSpeakers = useCallback((speakers: Participant[]) => {
    const speakingIdentities = new Set(
      speakers.map((speaker) => speaker.identity),
    );

    setParticipants((prev) => {
      let hasChanged = false;
      const next = new Map(prev);

      next.forEach((data, identity) => {
        const isSpeaking = speakingIdentities.has(identity);
        if (data.isSpeaking !== isSpeaking) {
          next.set(identity, { ...data, isSpeaking });
          hasChanged = true;
        }
      });

      return hasChanged ? next : prev;
    });
  }, []);

  const syncLocalParticipant = useCallback(
    (participant: LocalParticipant) => {
      setLocalParticipant(participant);
      syncLocalMediaState(participant);
      updateParticipant(participant);
    },
    [syncLocalMediaState, updateParticipant],
  );

  const setupRoomListeners = useCallback(
    (newRoom: Room) => {
      newRoom
        .on(RoomEvent.DataReceived, (payload, participant, kind, topic) => {
          onDataReceivedRef.current?.(payload, participant, kind, topic);
        })
        .on(RoomEvent.Connected, () => {
          setIsConnected(true);
          syncLocalParticipant(newRoom.localParticipant);
        })
        .on(RoomEvent.ParticipantAttributesChanged, (changed, participant) => {
          if (STATUS_KEY in changed) updateParticipant(participant);
        })
        .on(RoomEvent.Reconnected, () => {
          syncLocalParticipant(newRoom.localParticipant);
          newRoom.remoteParticipants.forEach(updateParticipant);
        })
        .on(RoomEvent.Disconnected, () => {
          setIsConnected(false);
          syncLocalMediaState(null);
        })
        .on(
          RoomEvent.ParticipantConnected,
          (participant: RemoteParticipant) => {
            updateParticipant(participant);
          },
        )
        .on(
          RoomEvent.ParticipantDisconnected,
          (participant: RemoteParticipant) => {
            setParticipants((prev) => {
              const next = new Map(prev);
              next.delete(participant.identity);
              return next;
            });
          },
        )
        .on(
          RoomEvent.TrackSubscribed,
          (
            _track: RemoteTrack,
            _publication: RemoteTrackPublication,
            participant: RemoteParticipant,
          ) => {
            updateParticipant(participant);
          },
        )
        .on(
          RoomEvent.TrackUnsubscribed,
          (
            _track: RemoteTrack,
            _publication: RemoteTrackPublication,
            participant: RemoteParticipant,
          ) => {
            updateParticipant(participant);
          },
        )
        .on(
          RoomEvent.TrackMuted,
          (_publication: TrackPublication, participant: Participant) => {
            updateParticipant(
              participant as RemoteParticipant | LocalParticipant,
            );
            if (participant.identity === newRoom.localParticipant.identity) {
              syncLocalMediaState(newRoom.localParticipant);
            }
          },
        )
        .on(
          RoomEvent.TrackUnmuted,
          (_publication: TrackPublication, participant: Participant) => {
            updateParticipant(
              participant as RemoteParticipant | LocalParticipant,
            );
            if (participant.identity === newRoom.localParticipant.identity) {
              syncLocalMediaState(newRoom.localParticipant);
            }
          },
        )
        .on(RoomEvent.LocalTrackPublished, () => {
          syncLocalParticipant(newRoom.localParticipant);
        })
        .on(RoomEvent.LocalTrackUnpublished, () => {
          syncLocalParticipant(newRoom.localParticipant);
        })
        .on(RoomEvent.ActiveSpeakersChanged, updateActiveSpeakers);
    },
    [
      syncLocalParticipant,
      syncLocalMediaState,
      updateParticipant,
      updateActiveSpeakers,
    ],
  );

  // LiveKit Room 연결
  const connectToRoom = useCallback(async () => {
    if (!serverUrl || !token) return;

    try {
      const newRoom = new Room({
        adaptiveStream: true,
        dynacast: true,
        videoCaptureDefaults: {
          resolution: {
            width: 1280,
            height: 720,
            frameRate: 30,
          },
        },
      });

      pendingRoomRef.current = newRoom;
      setupRoomListeners(newRoom);

      await newRoom.connect(serverUrl, token);

      if (pendingRoomRef.current !== newRoom) {
        newRoom.disconnect();
        return;
      }

      setRoom(newRoom);
      roomRef.current = newRoom;
      pendingRoomRef.current = null;

      newRoom.remoteParticipants.forEach((participant) => {
        updateParticipant(participant);
      });
    } catch (err) {
      console.error("LiveKit 연결 실패:", err);
      setError(err as Error);
    }
  }, [serverUrl, token, setupRoomListeners, updateParticipant]);

  // 마이크 토글
  const toggleMicrophone = useCallback(async () => {
    if (!roomRef.current || isMediaTogglePendingRef.current) return;

    setMediaTogglePending(true);
    try {
      const participant = roomRef.current.localParticipant;
      await participant.setMicrophoneEnabled(!participant.isMicrophoneEnabled);
      syncLocalMediaState(participant);
    } catch (err) {
      console.error("마이크 토글 실패:", err);
      setError(err as Error);
      syncLocalMediaState(roomRef.current.localParticipant);
    } finally {
      setMediaTogglePending(false);
    }
  }, [setMediaTogglePending, syncLocalMediaState]);

  // 카메라 토글
  const toggleCamera = useCallback(async () => {
    if (!roomRef.current || isMediaTogglePendingRef.current) return;

    setMediaTogglePending(true);
    try {
      const participant = roomRef.current.localParticipant;
      const nextEnabled = !participant.isCameraEnabled;
      await participant.setCameraEnabled(nextEnabled);
      await syncCameraBlur(participant);
      syncLocalMediaState(participant);
    } catch (err) {
      console.error("카메라 토글 실패:", err);
      setError(err as Error);
      syncLocalMediaState(roomRef.current.localParticipant);
    } finally {
      setMediaTogglePending(false);
    }
  }, [setMediaTogglePending, syncLocalMediaState, syncCameraBlur]);

  // 로컬 비디오/오디오 활성화
  const enableCameraAndMicrophone = useCallback(async () => {
    if (!roomRef.current) return;

    try {
      await roomRef.current.localParticipant.setCameraEnabled(true);
      await syncCameraBlur(roomRef.current.localParticipant);
      await roomRef.current.localParticipant.setMicrophoneEnabled(true);
      syncLocalMediaState(roomRef.current.localParticipant);
    } catch (err) {
      console.error("카메라/마이크 활성화 실패:", err);
      setError(err as Error);
      syncLocalMediaState(roomRef.current.localParticipant);
    }
  }, [syncLocalMediaState, syncCameraBlur]);

  // 초기 연결
  useEffect(() => {
    if (serverUrl && token) {
      connectToRoom();
    }

    return () => {
      const pendingRoom = pendingRoomRef.current;
      const activeRoom = roomRef.current;

      if (pendingRoom) {
        pendingRoom.disconnect();
      }
      if (activeRoom && activeRoom !== pendingRoom) {
        activeRoom.disconnect();
      }
      pendingRoomRef.current = null;
      roomRef.current = null;
      setRoom(null);
      setParticipants(new Map());
      setIsConnected(false);
      syncLocalMediaState(null);
    };
  }, [serverUrl, token, connectToRoom, syncLocalMediaState]);

  return {
    room,
    participants: Array.from(participants.values()),
    localParticipant,
    isConnected,
    isMicrophoneEnabled,
    isCameraEnabled,
    isMediaTogglePending,
    isBackgroundBlurEnabled,
    error,
    connectToRoom,
    enableCameraAndMicrophone,
    toggleMicrophone,
    toggleCamera,
    setBackgroundBlurEnabled,
  };
};
