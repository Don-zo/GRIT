export interface Friend {
  friendId: number;
  nickname: string;
  introduction: string;
}

export type ActivityStatus = "STUDYING" | "ONLINE" | "OFFLINE";

export interface FriendDetail {
  id: number;
  activityStatus?: ActivityStatus;
  nickname: string;
  introduction: string;
  imageUrl: string;
  dDayDate: string;
  dDayTitle: string;
  weeklyStudyTimeGoal: string;
}

export interface FriendListResponse {
  data: FriendDetail[];
}
