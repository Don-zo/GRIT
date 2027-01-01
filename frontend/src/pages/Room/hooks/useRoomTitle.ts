import { useQuery } from "@tanstack/react-query";
import { QUERY_KEYS } from "@/apis/constants/queryKeys";
import { groupApi } from "@/apis/domains/group/api";
import { useDocumentTitle } from "@/hooks/useDocumentTitle";

export function useRoomTitle(groupCode: string, minimized: boolean) {
  const { data: group } = useQuery({
    queryKey: QUERY_KEYS.groups.detail(groupCode),
    queryFn: () => groupApi.getMyGroup(groupCode),
  });

  useDocumentTitle(minimized ? undefined : group?.name);
  return group?.name;
}
