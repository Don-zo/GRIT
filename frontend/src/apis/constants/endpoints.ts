export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;
export const LIVEKIT_URL = import.meta.env.VITE_LIVEKIT_URL;

export const ENDPOINTS = {
  AUTH: {
    GOOGLE: "/api/auth/google",
    REFRESH: "/api/auth/refresh",
    LOGOUT: "/api/auth/logout",
  },
  MY: {
    INFO: "/api/members/me",
    PROFILE: "/api/members/me/profile",
    NICKNAME_CHECK: "/api/members/nickname-availability",
    IMAGE_UPLOAD: `/api/members/me/profile-image/upload-url`,
    STUDY_TIME: "/api/members/me/study-time",
    STUDY_TIME_RESUME: "/api/members/me/study-time/resume",
    STUDY_TIME_PAUSE: "/api/members/me/study-time/pause",
  },
  GROUP: {
    CREATE: "/api/groups",
    MY: "/api/groups/my",
    INFO: (groupCode: string) => `/api/groups/${groupCode}`,
    MEMBERS: (groupCode: string) => `/api/groups/${groupCode}/members`,
    MEMBER_TODOS: (groupCode: string, memberId: number) =>
      `/api/groups/${groupCode}/members/${memberId}/todos`,
    JOIN: (groupCode: string) => `/api/groups/${groupCode}/join`,
    IMAGE_UPLOAD: "/api/groups/image-upload-url",
  },
  FRIEND: {
    LIST: "/api/friends",
    PROGRESS: (friendId: number) => `/api/friends/${friendId}/progress`,
    PRESENCE: "/api/friends/presence",
    DETAIL: (nickname: string) => `/api/friends/${nickname}`,
  },
  LIVEKIT: {
    TOKEN: (groupCode: string) => `/api/group/${groupCode}/livekit/token`,
    OTHER_ROOM: (groupCode: string) =>
      `/api/group/${groupCode}/livekit/other-room`,
    REACTIONS: (groupCode: string) =>
      `/api/group/${groupCode}/livekit/reactions`,
    STATUS: (groupCode: string) => `/api/group/${groupCode}/livekit/status`,
    REACTION: (groupCode: string) => `/api/group/${groupCode}/livekit/reaction`,
    STUDY_TIME: (groupCode: string) =>
      `/api/group/${groupCode}/livekit/study-time`,
    STUDY_TIME_RESUME: (groupCode: string) =>
      `/api/group/${groupCode}/livekit/study-time/resume`,
    STUDY_TIME_PAUSE: (groupCode: string) =>
      `/api/group/${groupCode}/livekit/study-time/pause`,
  },
  POMODORO: {
    STATUS: (groupCode: string) => `/api/group/${groupCode}/livekit/pomodoro`,
    START: (groupCode: string) =>
      `/api/group/${groupCode}/livekit/pomodoro/start`,
    PAUSE: (groupCode: string) =>
      `/api/group/${groupCode}/livekit/pomodoro/pause`,
    RESUME: (groupCode: string) =>
      `/api/group/${groupCode}/livekit/pomodoro/resume`,
    STOP: (groupCode: string) =>
      `/api/group/${groupCode}/livekit/pomodoro/stop`,
  },
  TODO: {
    BY_ID: (todoId: number) => `/api/members/me/todos/${todoId}`,
    DONE: (todoId: number) => `/api/members/me/todos/${todoId}/done`,
    DUE_DATE: (todoId: number) => `/api/members/me/todos/${todoId}/due-date`,
    LIST: `/api/members/me/todos`,
    ACHIEVEMENT: `/api/members/me/todos/achievement`,
    CATEGORIES: `/api/members/me/todo-categories`,
    CATEGORY_BY_ID: (categoryId: number) =>
      `/api/members/me/todo-categories/${categoryId}`,
    CATEGORIES_REORDER: `/api/members/me/todo-categories/reorder`,
  },
} as const;
