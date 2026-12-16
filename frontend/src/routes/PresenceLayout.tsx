import { useQuery } from "@tanstack/react-query";
import { Outlet } from "react-router-dom";
import { QUERY_KEYS } from "@/apis/constants/queryKeys";
import { friendApi } from "@/apis/domains/friend/api";
import { getAccessToken, LAST_PRESENCE } from "@/utils/tokenStorage";

const HEARTBEAT_INTERVAL = 30_000;

async function sendHeartbeat() {
  const token = getAccessToken();
  if (!token) return;

  // 다른 탭에서 최근 갱신했다면 생략한다. 실패 시에는 다음 탭이 재시도할 수 있다.
  const now = Date.now();
  const elapsed = now - Number(localStorage.getItem(LAST_PRESENCE));
  if (elapsed >= 0 && elapsed < HEARTBEAT_INTERVAL - 1_000) return;

  await friendApi.heartbeat();
  if (getAccessToken() === token) localStorage.setItem(LAST_PRESENCE, String(now));
}

async function heartbeat() {
  if (navigator.locks) {
    await navigator.locks.request("grit.presence", sendHeartbeat);
  } else {
    await sendHeartbeat();
  }
  return null;
}

export default function PresenceLayout() {
  useQuery({
    queryKey: QUERY_KEYS.friend.presence,
    queryFn: heartbeat,
    refetchInterval: HEARTBEAT_INTERVAL,
    refetchIntervalInBackground: true,
    refetchOnWindowFocus: "always",
    retry: false,
  });

  return <Outlet />;
}
