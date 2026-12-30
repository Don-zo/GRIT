export type WeeklyStudyProgress = {
  weeklyStudyTimeGoalSeconds: number | null;
  currentWeekStudyTimeSeconds: number;
};

export type MemberStudyTimeResponse = WeeklyStudyProgress & {
  weekStartDate: string;
  running: boolean;
  serverNow: string;
  lastStartedAt: string | null;
};

export type GroupMemberStudyTimeResponse = MemberStudyTimeResponse & {
  memberId: number;
  nickname: string;
};
