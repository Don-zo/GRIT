import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Navigate, Outlet, useMatch } from "react-router-dom";
import { RoomSessionContext } from "@/contexts/RoomSessionContext";
import RoomPage from "@/pages/Room";
import { PATHS } from "./path";
import { QUERY_KEYS } from "@/apis/constants/queryKeys";
import { friendApi } from "@/apis/domains/friend/api";
import { getAccessToken, LAST_PRESENCE } from "@/utils/tokenStorage";

const HEARTBEAT_INTERVAL = 30_000;

async function sendHeartbeat() {
  const token = getAccessToken();
  if (!token) return null;

  // 다른 탭에서 최근 갱신했다면 생략한다. 실패 시에는 다음 탭이 재시도할 수 있다.
  const now = Date.now();
  const [timestamp, status] = (localStorage.getItem(LAST_PRESENCE) ?? "").split(":");
  const elapsed = now - Number(timestamp);
  if (elapsed >= 0 && elapsed < HEARTBEAT_INTERVAL - 1_000 &&
      (status === "ONLINE" || status === "STUDYING")) {
    return status;
  }

  const activity = await friendApi.heartbeat();
  if (activity && getAccessToken() === token) {
    localStorage.setItem(LAST_PRESENCE, `${now}:${activity}`);
  }
  return activity;
}

async function heartbeat() {
  if (navigator.locks) {
    return navigator.locks.request("grit.presence", sendHeartbeat);
  }
  return sendHeartbeat();
}

export default function PresenceLayout() {
  const requestedCode = useMatch(PATHS.ROOM)?.params.groupCode;
  const [joinedCode, setJoinedCode] = useState<string | null>(null);
  const groupCode = joinedCode ?? requestedCode;
  const switchingRooms =
    joinedCode && requestedCode && joinedCode !== requestedCode;

  const { data, isError } = useQuery({
    queryKey: QUERY_KEYS.friend.presence,
    queryFn: heartbeat,
    refetchInterval: HEARTBEAT_INTERVAL,
    refetchIntervalInBackground: true,
    refetchOnWindowFocus: "always",
    retry: false,
    gcTime: 0,
  });

  return (
    <>
      <RoomSessionContext.Provider
        value={
          joinedCode
            ? { groupCode: joinedCode, leave: () => setJoinedCode(null) }
            : null
        }
      >
        {switchingRooms ? (
          <Navigate
            to={PATHS.HOME}
            replace
            state={{ openOtherRoomModalFor: requestedCode }}
          />
        ) : (
          <Outlet context={isError ? null : data} />
        )}
      </RoomSessionContext.Provider>
      {groupCode && (
        <RoomPage
          key={groupCode}
          groupCode={groupCode}
          minimized={requestedCode !== groupCode}
          onSessionChange={setJoinedCode}
        />
      )}
    </>
  );
}
