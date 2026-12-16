import { useQuery } from "@tanstack/react-query";
import { Outlet } from "react-router-dom";
import { QUERY_KEYS } from "@/apis/constants/queryKeys";
import { friendApi } from "@/apis/domains/friend/api";
import { getAccessToken } from "@/utils/tokenStorage";

export default function PresenceLayout() {
  useQuery({
    queryKey: QUERY_KEYS.friend.presence,
    queryFn: async () => {
      if (getAccessToken()) await friendApi.heartbeat();
      return null;
    },
    refetchInterval: 30_000,
    refetchIntervalInBackground: true,
    refetchOnWindowFocus: "always",
    retry: false,
  });

  return <Outlet />;
}
