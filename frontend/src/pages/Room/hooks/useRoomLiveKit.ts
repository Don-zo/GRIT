import { useCallback, useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { isAxiosError } from "axios";
import { checkIsInOtherRoom, getLiveKitToken, updateRoomStatus } from "@/apis/domains/livekit/api";
import { LIVEKIT_URL } from "@/apis/constants/endpoints";
import { useLiveKit } from "@/hooks/useLiveKit";
import { timedStatus } from "@/utils/roomStatus";
import { useToastContext } from "@/contexts/ToastContext";
import { PATHS } from "@/routes/path";
import type { RoomEntryLocationState } from "@/pages/Home/hooks/useRoomEntryFlow";
import {
  acknowledgeLiveKitLeave,
  isActiveInOtherLiveKitRoom,
  markLiveKitRoomJoined,
  markLiveKitRoomLeft,
  subscribeLiveKitRoomSync,
} from "@/utils/livekitRoomSync";

export function useRoomLiveKit(
  groupCode: string,
  onDataReceived: (payload: Uint8Array) => void,
  minimized: boolean,
  onSessionChange: (groupCode: string | null) => void,
) {
  const navigate = useNavigate();
  const location = useLocation();
  const { notify } = useToastContext();
  const [token, setToken] = useState<string | null>(null);
  const joinRequestIdRef = useRef(0);
  const hasMarkedJoinedRef = useRef(false);
  const roomRef = useRef<ReturnType<typeof useLiveKit>["room"]>(null);

  // 같은 방을 축소하거나 복원할 때는 입장 요청을 다시 보내지 않는다.
  const [shouldForceEnter] = useState(
    () => (location.state as RoomEntryLocationState | null)?.forceEnterAfterLeave === true,
  );

  const {
    participants,
    room,
    error,
    isConnected,
    isMicrophoneEnabled,
    isCameraEnabled,
    isMediaTogglePending,
    isBackgroundBlurEnabled,
    toggleMicrophone,
    toggleCamera,
    setBackgroundBlurEnabled,
  } = useLiveKit({
    serverUrl: token ? LIVEKIT_URL : "",
    token: token || "",
    onDataReceived,
  });

  roomRef.current = room;

  const disconnect = useCallback(() => {
    hasMarkedJoinedRef.current = false;
    markLiveKitRoomLeft();
    void roomRef.current?.disconnect();
    onSessionChange(null);
  }, [onSessionChange]);

  const leaveToHome = useCallback(
    (options?: { replace?: boolean; openModalFor?: string }) => {
      disconnect();

      const state: RoomEntryLocationState | undefined = options?.openModalFor
        ? { openOtherRoomModalFor: options.openModalFor }
        : undefined;

      navigate(PATHS.HOME, {
        replace: options?.replace,
        state,
      });
    },
    [disconnect, navigate],
  );

  useEffect(() => {
    if (!groupCode) return;

    let cancelled = false;
    const requestId = ++joinRequestIdRef.current;
    const allowForceEnter = shouldForceEnter;
    hasMarkedJoinedRef.current = false;
    setToken(null);

    const prepareEntry = async () => {
      try {
        if (!allowForceEnter) {
          if (isActiveInOtherLiveKitRoom(groupCode)) {
            if (!cancelled && requestId === joinRequestIdRef.current) {
              notify(
                "이미 다른 방에 참여 중입니다. 기존 방에서 나간 뒤 입장해주세요.",
                "error",
              );
              leaveToHome({ replace: true, openModalFor: groupCode });
            }
            return;
          }

          const isInOtherRoom = await checkIsInOtherRoom(groupCode);
          if (cancelled || requestId !== joinRequestIdRef.current) return;

          if (isInOtherRoom) {
            notify(
              "이미 다른 방에 참여 중입니다. 기존 방에서 나간 뒤 입장해주세요.",
              "error",
            );
            leaveToHome({ replace: true, openModalFor: groupCode });
            return;
          }
        }

        const newToken = await getLiveKitToken(groupCode);
        if (cancelled || requestId !== joinRequestIdRef.current) return;

        setToken(newToken);
      } catch (err) {
        if (cancelled || requestId !== joinRequestIdRef.current) return;

        console.error("LiveKit 입장 준비 실패", err);

        if (isAxiosError(err) && err.response?.status === 403) {
          notify("해당 그룹에 참여하지 않은 사용자입니다.", "error");
        } else if (isAxiosError(err) && err.response?.status === 404) {
          notify("존재하지 않는 그룹입니다.", "error");
        } else {
          notify("방 입장에 실패했습니다. 다시 시도해주세요.", "error");
        }

        leaveToHome({ replace: true });
      }
    };

    void prepareEntry();

    return () => {
      cancelled = true;
    };
  }, [groupCode, leaveToHome, notify, shouldForceEnter]);

  useEffect(() => {
    if (!isConnected) {
      if (hasMarkedJoinedRef.current) {
        disconnect();
        notify("캠스터디 연결이 종료됐어요.", "error");
        if (!minimized) navigate(PATHS.HOME, { replace: true });
      }
      return;
    }
    if (hasMarkedJoinedRef.current) return;
    markLiveKitRoomJoined(groupCode);
    hasMarkedJoinedRef.current = true;
    onSessionChange(groupCode);
  }, [disconnect, groupCode, isConnected, minimized, navigate, notify, onSessionChange]);

  useEffect(() => {
    if (error) {
      console.error("livekit 에러", error);
    }
  }, [error]);

  const handleLeaveRoom = useCallback(() => {
    if (minimized) disconnect();
    else leaveToHome({ replace: true });
  }, [disconnect, leaveToHome, minimized]);

  useEffect(() => {
    return subscribeLiveKitRoomSync({
      onLeaveRequest: ({ requestId, exceptGroupCode }) => {
        if (exceptGroupCode && groupCode === exceptGroupCode) {
          acknowledgeLiveKitLeave(requestId);
          return;
        }

        handleLeaveRoom();
        acknowledgeLiveKitLeave(requestId);
      },
    });
  }, [groupCode, handleLeaveRoom]);

  useEffect(() => {
    const handlePageHide = () => {
      markLiveKitRoomLeft();
    };

    window.addEventListener("pagehide", handlePageHide);
    return () => {
      window.removeEventListener("pagehide", handlePageHide);
      markLiveKitRoomLeft();
    };
  }, []);

  const [savingStatus, setSavingStatus] = useState(false);
  const [savedStatus, setSavedStatus] = useState<{
    room: NonNullable<typeof room>;
    previous: string;
    code: string;
    message: string;
  }>();
  const identity = room?.localParticipant.identity;
  const liveStatus = participants.find(
    (participant) => participant.identity === identity,
  )?.statusMessage ?? "";

  // 속성 이벤트가 늦거나 서버가 코드만 돌려줄 때도 내 캠과 팝업은 같은 시간을 쓴다.
  const myStatus = savedStatus && savedStatus.room === room &&
    (liveStatus === savedStatus.previous || liveStatus === savedStatus.code)
    ? savedStatus.message
    : liveStatus;
  const remoteParticipants = myStatus === liveStatus ? participants : participants.map(
    (participant) => participant.identity === identity
      ? { ...participant, statusMessage: myStatus }
      : participant,
  );

  async function changeStatus(message: string, returnMinutes?: number) {
    if (!room || !groupCode || !isConnected || savingStatus) return false;
    setSavingStatus(true);
    const startedAt = Date.now();
    try {
      await updateRoomStatus(groupCode, message, returnMinutes);
      if (roomRef.current !== room) return false;
      setSavedStatus({
        room,
        previous: liveStatus,
        code: message,
        message: timedStatus(message, startedAt, returnMinutes),
      });
      return true;
    } catch {
      notify("상태를 변경하지 못했어요. 다시 시도해 주세요.", "error");
      return false;
    } finally {
      setSavingStatus(false);
    }
  }

  return {
    myStatus,
    changeStatus,
    statusDisabled: !room || !isConnected || savingStatus,
    remoteParticipants,
    isConnected,
    isMicrophoneEnabled,
    isCameraEnabled,
    isMediaTogglePending,
    isBackgroundBlurEnabled,
    toggleMicrophone,
    toggleCamera,
    setBackgroundBlurEnabled,
    handleLeaveRoom,
  };
}
