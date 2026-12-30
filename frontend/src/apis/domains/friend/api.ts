import apiClient from "@/apis/client/apiClient";
import { ENDPOINTS } from "@/apis/constants/endpoints";
import type {
  ActivityStatus,
  FriendDetail,
  FriendProgress,
} from "@/apis/domains/friend/type";

export const friendApi = {
  heartbeat: async () => {
    const { data } = await apiClient.put<{ activityStatus: ActivityStatus }>(
      ENDPOINTS.FRIEND.PRESENCE,
    );
    return data?.activityStatus ?? null;
  },
  getList: async (): Promise<FriendDetail[]> => {
    const response = await apiClient.get<FriendDetail[]>(ENDPOINTS.FRIEND.LIST);
    return response.data;
  },
  getProgress: async (friendId: number, signal: AbortSignal) => {
    const { data } = await apiClient.get<FriendProgress>(
      ENDPOINTS.FRIEND.PROGRESS(friendId),
      { signal },
    );
    return data;
  },
  addFriend: async (nickname: string): Promise<FriendDetail> => {
    const response = await apiClient.post<FriendDetail>(
      ENDPOINTS.FRIEND.DETAIL(nickname),
    );
    return response.data;
  },
  removeFriend: async (nickname: string): Promise<void> => {
    await apiClient.delete(ENDPOINTS.FRIEND.DETAIL(nickname));
  },
};
